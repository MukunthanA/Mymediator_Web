import * as Yup from "yup";

// Base schema with all common fields
const baseFormSchema = {
  title: Yup.string().required("Title is required"),
  
  brand_id: Yup.string().required("Brand is required"),
  brand_name: Yup.string().when("brand_id", (brand_id, schema) => {
    return brand_id === "other"
      ? schema.required("Brand name is required when 'Other' is selected")
      : schema.notRequired();
  }),
  
  model_id: Yup.string().required("Model is required"),
  model_name: Yup.string().when("model_id", (model_id, schema) => {
    return model_id === "other"
      ? schema.required("Model name is required when 'Other' is selected")
      : schema.notRequired();
  }),
  
  // year: Yup.string()
  //   .required("Year is required")
  //   .matches(/^\d{4}$/, "Year must be a 4-digit number"),

  year: Yup.string()
  .required("Year is required")
  .matches(
    /^\d{4}$/,
    "Year must be a 4-digit number"
  )
  .test(
    "minimum-year",
    "Year cannot be less than 1900",
    (value) => {
      if (!value) return true;

      const year = Number(value);

      return year >= 1900;
    }
  )
  .test(
    "maximum-year",
    "Year cannot be greater than the current year",
    (value) => {
      if (!value) return true;

      const year = Number(value);
      const currentYear = new Date().getFullYear();

      return year <= currentYear;
    }
  ),
    
  address: Yup.string().required("Address is required"),
  latitude: Yup.string().required("Latitude is required"),
  longitude: Yup.string().required("Longitude is required"),
  state_id: Yup.string().required("State is required"),
  district_id: Yup.string().required("District is required"),
  // city_id: Yup.string().required("City is required"),
  
  price: Yup.string()
    .required("Price is required")
    .matches(/^[0-9]+(\.[0-9]{1,2})?$/, "Price must be a valid number"),
    
  mobile_number: Yup.string()
    .required("Mobile number is required")
    .matches(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
    
  description: Yup.string().required("Short description is required"),
  

   images: Yup.array().required("images is required"),
    videos: Yup.array().of(
      Yup.mixed()
        .test("fileType", "Only video files are allowed", (file) => {
          if (!file) return true; // ✅ Skip validation if no file (not required)
          return file && (!file.type || file.type.startsWith("video/"));
        })
        .test("fileSize", "Please upload a video below 20MB, or upload below 50MB and we will compress it to 20MB.", (file) => {
          if (!file || !file.size) return true;
          return file.size <= 20 * 1024 * 1024;
        })
    ),
  // images: Yup.array()
  //   .test("fileSize", "Each image must be less than 5MB", (value) => {
  //     if (!value || value.length === 0) return true;
  //     return value.every((file) => file.size <= 5 * 1024 * 1024);
  //   })
  //   .test(
  //     "fileType",
  //     "Only JPG, PNG, GIF, or WEBP images are allowed",
  //     (value) => {
  //       if (!value || value.length === 0) return true;
  //       return value.every((file) =>
  //         ["image/jpeg", "image/png", "image/gif", "image/webp"].includes(
  //           file.type
  //         )
  //       );
  //     }
  //   ),
    
  // videos: Yup.array()
  //   .test("fileSize", "Each video must be less than 50MB", (value) => {
  //     if (!value || value.length === 0) return true;
  //     return value.every((file) => file.size <= 50 * 1024 * 1024);
  //   })
  //   .test("fileType", "Only video files are allowed", (value) => {
  //     if (!value || value.length === 0) return true;
  //     return value.every((file) => file.type.startsWith("video/"));
  //   }),


};

// Motor bike specific fields (not for bicycles)
const motorBikeFields = {
  kilometers: Yup.string().required("Kilometers driven is required"),
  engine_cc: Yup.string().required("Engine capacity is required"),
  fuel_type_id: Yup.string().required("Fuel type is required"),
  number_of_owner_id: Yup.string().required("Number of owners is required"),
};

// Function to create dynamic schema based on vehicle type
export const createBikeFormSchema = (slug) => {
  const isBicycle = slug?.toLowerCase().includes('bicycle');
  const isElectric = slug?.toLowerCase().includes('electric');
  
  console.log("🔧 Creating validation schema for:", { slug, isBicycle, isElectric });
  
  if (isBicycle) {
    // For bicycles: exclude motor bike specific fields
    console.log("🚲 Using bicycle validation schema (no kilometers, engine_cc, fuel_type_id, number_of_owner_id)");
    return Yup.object().shape(baseFormSchema);
  } else {
    // For motor & electric bikes: include all fields
    console.log("🏍️ Using bike validation schema (all fields required)");
    return Yup.object().shape({
      ...baseFormSchema,
      kilometers: Yup.string().required("Kilometers driven is required"),
      engine_cc: Yup.string().required(
        isElectric ? "Battery capacity is required" : "Engine capacity is required"
      ),
      fuel_type_id: isElectric
        ? Yup.string().notRequired()
        : Yup.string().required("Fuel type is required"),
      number_of_owner_id: Yup.string().required("Number of owners is required"),
    });
  }
};

// Default export for backward compatibility (motor bike schema)
export const uploadBikeFormSchema = Yup.object().shape({
  ...baseFormSchema,
  ...motorBikeFields,
});

// Alternative approach: Single schema with conditional validation
export const conditionalBikeFormSchema = Yup.object().shape({
  ...baseFormSchema,
  
  // Conditional validation for motor bike fields
  kilometers: Yup.string().when('$vehicleType', (vehicleType, schema) => {
    return vehicleType === 'bicycle' 
      ? schema.notRequired() 
      : schema.required("Kilometers driven is required");
  }),
  
  engine_cc: Yup.string().when('$vehicleType', (vehicleType, schema) => {
    return vehicleType === 'bicycle' 
      ? schema.notRequired() 
      : schema.required("Engine capacity is required");
  }),
  
  fuel_type_id: Yup.string().when('$vehicleType', (vehicleType, schema) => {
    return vehicleType === 'bicycle' 
      ? schema.notRequired() 
      : schema.required("Fuel type is required");
  }),

  number_of_owner_id: Yup.string().when('$vehicleType', (vehicleType, schema) => {
    return vehicleType === 'bicycle'
      ? schema.notRequired()
      : schema.required("Number of owners is required");
  }),
});

// Helper function to get vehicle type from slug
export const getVehicleType = (slug) => {
  return slug?.toLowerCase().includes('bicycle') ? 'bicycle' : 'motorbike';
};