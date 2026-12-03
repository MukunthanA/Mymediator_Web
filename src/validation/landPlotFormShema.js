import * as Yup from 'yup';

export const landPlotFormSchema = Yup.object().shape({
  propertyName: Yup.string().required('Property name is required'),
  mobileNumber: Yup.string()
    .required('Mobile number is required')
    .matches(/^[0-9]{10}$/, 'Mobile number must be 10 digits'),
  propertyType: Yup.string().required('Property type is required'),
  listedBy: Yup.string().required('Listed by is required'),
  plotarea: Yup.string().required('Plot area is required'),
  length: Yup.string().required('Length is required'),
  breadth: Yup.string().required('breadth is required'),
  buildingDirection: Yup.string().required('Direction is required'),
  amount: Yup.string()
  .required('Amount is required')
  .matches(/^[0-9]+(\.[0-9]{1,2})?$/, 'Amount must be a valid number'),
  address: Yup.string().required('Address is required'),
  state: Yup.string().required('State is required'),
  district: Yup.string().required('District is required'),
  description: Yup.string().required('Description is required'),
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



  images: Yup.array()
    .required('At least one image is required')
    .min(1, 'Please upload at least one image')
    .test('fileSize', 'Each image file should be less than 5MB', (value) => {
      if (!value || value.length === 0) return true;
      return value.every(file => file.size <= 5 * 1024 * 1024);
    })
    .test('fileType', 'Only image files are allowed', (value) => {
      if (!value || value.length === 0) return true;
      return value.every(file => 
        ['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(file.type)
      );
    }),
  videos: Yup.array()
    .max(2, 'You can upload a maximum of 2 videos.')
    .test('fileSize', 'Each video file should be less than 20MB', (value) => {
      if (!value || value.length === 0) return true;
      return value.every(file => file.size <= 20 * 1024 * 1024);
    })
    .test('fileType', 'Videos must be MP4, MOV or AVI format.', (value) => {
      if (!value || value.length === 0) return true;
      const allowedMimes = ['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/avi', 'video/webm'];
      return value.every(file => 
        (file.type && allowedMimes.includes(file.type)) ||
        (file.name && /\.(mp4|mov|avi|webm)$/i.test(file.name))
      );
    }),
});