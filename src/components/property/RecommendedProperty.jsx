import React, { useState, useEffect } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import IMAGES from "@/utils/images.js";
import OptimizedImage from "@/components/common/OptimizedImage";
import { useMediaQuery } from "react-responsive";
import { Card, CardContent } from "@mui/material";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import { red } from "@mui/material/colors";
import { api } from "@/api/axios";
import { useNavigate, useParams } from "react-router-dom";

const RecommendedProperty = ({ currentId, currentSlug }) => {
  const navigate = useNavigate();
  const { slug, id } = useParams();
  const isMobile = useMediaQuery({ maxWidth: 767 });

  const [properties, setProperties] = useState([]);

  const excludeSlug = currentSlug || slug;
  const excludeId = currentId || id;

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const selectedLocation = JSON.parse(
          localStorage.getItem("selectedLocation")
        );
        const latitude = selectedLocation?.latitude;
        const longitude = selectedLocation?.longitude;

        if (!latitude || !longitude) return;

        const response = await api.get(`/properties/populer/list`, {
          params: { latitude, longitude },
        });

        const rawList = response.data.data || [];
        const filtered = rawList.filter((item) => {
          if (
            excludeSlug &&
            (String(item.action_slug) === String(excludeSlug) ||
              String(item.id) === String(excludeSlug))
          ) {
            return false;
          }
          if (excludeId && String(item.id) === String(excludeId)) {
            return false;
          }
          return true;
        });

        setProperties(filtered);
      } catch (error) {
        console.error("API error:", error);
      }
    };

    fetchProperties();
  }, [excludeSlug, excludeId]);

  const handleCardClick = (property) => {
    window.location.href = `/properties/${property.action_slug}`;
  };

  if (!properties || properties.length === 0) {
    return null;
  }

  return (
    <>
      <div className="h-[40px]"></div>
      <h1 className="text-left text-black text-[24px] font-semibold px-3">
        Recommended Property
      </h1>
      <div className="py-8">
        <Swiper
          modules={[Autoplay]}
          autoplay={{ delay: 3000, disableOnInteraction: false }}
          spaceBetween={10}
          breakpoints={{
            320: {
              slidesPerView: 1.5,
            },
            640: {
              slidesPerView: 2,
            },
            768: {
              slidesPerView: 3,
            },
            1024: {
              slidesPerView: 4,
            },
          }}
        >
          {properties.map((property) => (
            <SwiperSlide key={property.id}>
              <Card
                onClick={() => handleCardClick(property)}
                className="cursor-pointer max-w-[275px] w-full rounded-lg shadow-md overflow-hidden hover:shadow-lg mx-auto"
              >
                <div className="relative">
                  <OptimizedImage
                    src={property.image_url}
                    alt={property.property_name}
                    className="w-full h-36 object-cover"
                    fallbackSrc={IMAGES.placeholderimg}
                  />
                </div>

                <CardContent className="p-3">
                  <h3 className="font-bold text-lg truncate">
                    {property.property_name}
                  </h3>

                  <div className="flex items-center text-sm text-gray-500 mt-1">
                    <LocationOnIcon sx={{ color: red[500] }} />
                    <span className="truncate">
                      {property.district}, {property.state}
                    </span>
                  </div>

                  <div className="mt-3 pt-3 border-t border-gray-200 flex justify-between items-center">
                    <span className="text-sm text-gray-500">
                      {property.post_year}
                    </span>
                    <span className="font-bold text-lg">
                      ₹ {property.amount}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </>
  );
};

export default RecommendedProperty;
