const IMAGES = {
  logo: new URL("../assets/images/common/logo.png", import.meta.url).href,
  profile: new URL("../assets/images/common/profile.png", import.meta.url).href,
  location: new URL(
    "../assets/images/common/location-icon.svg",
    import.meta.url
  ).href,
  googlePlay: new URL(
    "../assets/images/common/google-play.png",
    import.meta.url
  ).href,
  appStore: new URL("../assets/images/common/app-store.png", import.meta.url)
    .href,
  phonemodel: new URL("../assets/images/common/phonemodel.png", import.meta.url)
    .href,
  heroBanner: new URL("../assets/images/common/tittlebg.jpg", import.meta.url)
    .href,
  doublearrow: new URL(
    "../assets/images/common/doublearrow.png",
    import.meta.url
  ).href,
  placeholderimg: new URL("../assets/images/common/placeholder.png", import.meta.url)
    .href,
    placeholderprofile: new URL("../assets/images/common/placeholderprofile2.avif", import.meta.url)
    .href,
  // property banner images
  propertybanner1: new URL(
    "../assets/images/property/propertybanner1.jpg",
    import.meta.url
  ).href,
  propertybanner2: new URL(
    "../assets/images/property/propertybanner2.png",
    import.meta.url
  ).href,
  propertybanner3: new URL(
    "../assets/images/property/propertybanner3.jpg",
    import.meta.url
  ).href,

  propertydetails: new URL(
    "../assets/images/property/propertydetails.jpeg",
    import.meta.url
  ).href,
  otpbanner: new URL("../assets/images/common/otpbanner.png", import.meta.url)
    .href,
  loginbanner: new URL("../assets/images/common/login.png", import.meta.url)
    .href,
  signupbanner: new URL("../assets/images/common/signup.png", import.meta.url)
    .href,
  sellerproperty: new URL(
    "../assets/images/common/property.png",
    import.meta.url
  ).href,
  propertycategory: new URL(
    "../assets/images/common/propertycategory.png",
    import.meta.url
  ).href,
  electronicscategory: new URL(
    "../assets/images/common/electronicscategory.png",
    import.meta.url
  ).href,
  carcategory: new URL(
    "../assets/images/common/carcategory.png",
    import.meta.url
  ).href,
  bikecategory: new URL(
    "../assets/images/common/bike.png",
    import.meta.url
  ).href,
  sellerbike: new URL("../assets/images/common/bike.png", import.meta.url).href,

  // Electronics
  mac1: new URL("../assets/images/electronics/mac1.png", import.meta.url).href,
  mac2: new URL("../assets/images/electronics/mac2.png", import.meta.url).href,
  mac3: new URL("../assets/images/electronics/mac3.png", import.meta.url).href,
  mac4: new URL("../assets/images/electronics/mac4.png", import.meta.url).href,
  mac5: new URL("../assets/images/electronics/mac5.png", import.meta.url).href,
  mac6: new URL("../assets/images/electronics/mac6.png", import.meta.url).href,
  mac7: new URL("../assets/images/electronics/mac7.png", import.meta.url).href,
  mac8: new URL("../assets/images/electronics/mac8.png", import.meta.url).href,
  mac9: new URL("../assets/images/electronics/mac9.png", import.meta.url).href,
  mac10: new URL("../assets/images/electronics/mac10.png", import.meta.url)
    .href,
  mac11: new URL("../assets/images/electronics/mac11.png", import.meta.url)
    .href,
  mac12: new URL("../assets/images/electronics/mac12.png", import.meta.url)
    .href,
  mac13: new URL("../assets/images/electronics/mac13.png", import.meta.url)
    .href,
  mac14: new URL("../assets/images/electronics/mac14.png", import.meta.url)
    .href,
  mac15: new URL("../assets/images/electronics/mac15.png", import.meta.url)
    .href,
  mac16: new URL("../assets/images/electronics/mac16.png", import.meta.url)
    .href,

  hplogo: new URL("../assets/images/common/hplogo.png", import.meta.url).href,
  delllogo: new URL("../assets/images/common/delllogo.png", import.meta.url)
    .href,
  acerlogo: new URL("../assets/images/common/acerlogo.png", import.meta.url)
    .href,
  applelogo: new URL("../assets/images/common/applelogo.png", import.meta.url)
    .href,
  lenovalogo: new URL("../assets/images/common/lenovalogo.png", import.meta.url)
    .href,
  thinkpadlogo: new URL(
    "../assets/images/common/thinkpadlogo.png",
    import.meta.url
  ).href,

  // property
  property1: new URL("@/assets/images/property/property1.png", import.meta.url)
    .href,
  property2: new URL("@/assets/images/property/property2.jpeg", import.meta.url)
    .href,
  property3: new URL("@/assets/images/property/property3.jpeg", import.meta.url)
    .href,
  property4: new URL("@/assets/images/property/property4.jpeg", import.meta.url)
    .href,
  property5: new URL("@/assets/images/property/property5.png", import.meta.url)
    .href,
  property6: new URL("@/assets/images/property/property6.png", import.meta.url)
    .href,
  property7: new URL("@/assets/images/property/property7.jpeg", import.meta.url)
    .href,

  // cars

  car1: new URL("@/assets/images/cars/car1.png", import.meta.url).href,
  car2: new URL("@/assets/images/cars/car2.jpeg", import.meta.url).href,
  car3: new URL("@/assets/images/cars/car3.jpeg", import.meta.url).href,
  car4: new URL("@/assets/images/cars/car4.jpeg", import.meta.url).href,
  car5: new URL("@/assets/images/cars/car5.jpeg", import.meta.url).href,
  car6: new URL("@/assets/images/cars/car6.jpeg", import.meta.url).href,
  car7: new URL("@/assets/images/cars/car7.png", import.meta.url).href,
  car8: new URL("@/assets/images/cars/car8.png", import.meta.url).href,
  hondaLogo: new URL("@/assets/images/cars/hondalogo.png", import.meta.url)
    .href,
  hyndaiLogo: new URL("@/assets/images/cars/hondalogo.png", import.meta.url)
    .href,
  mahendraLogo: new URL(
    "@/assets/images/cars/mahendralogo.png",
    import.meta.url
  ).href,
  maruthiLogo: new URL("@/assets/images/cars/marutilogo.png", import.meta.url)
    .href,
  tataLogo: new URL("@/assets/images/cars/tatalogo.png", import.meta.url).href,
  toyotoLogo: new URL("@/assets/images/cars/toyatologo.png", import.meta.url)
    .href,
  // bikes

  bike1: new URL("@/assets/images/bikes/bike1.png", import.meta.url).href,
  bike2: new URL("@/assets/images/bikes/bike2.png", import.meta.url).href,
  bike3: new URL("@/assets/images/bikes/bike3.jpeg", import.meta.url).href,
  bike4: new URL("@/assets/images/bikes/bike4.png", import.meta.url).href,
  bike5: new URL("@/assets/images/bikes/bike5.jpeg", import.meta.url).href,
  bike6: new URL("@/assets/images/bikes/bike6.png", import.meta.url).href,
  bike7: new URL("@/assets/images/bikes/bike7.png", import.meta.url).href,
  bike8: new URL("@/assets/images/bikes/bike8.png", import.meta.url).href,
  bike9: new URL("@/assets/images/bikes/bike9.png", import.meta.url).href,
  bike10: new URL("@/assets/images/bikes/bike10.png", import.meta.url).href,
  bike11: new URL("@/assets/images/bikes/bike11.jpeg", import.meta.url).href,

  // seller
  userImg: new URL("@/assets/images/seller/userimg.png", import.meta.url).href,

  // subscriptiom
  basicSubscription: new URL(
    "@/assets/images/common/basicsubscriptionimg.png",
    import.meta.url
  ).href,
  premiumSubscription: new URL(
    "@/assets/images/common/premiumsubscription.png",
    import.meta.url
  ).href,
  propremiumimg: new URL(
    "@/assets/images/common/propremiumimg.png",
    import.meta.url
  ).href,
subscriptionbg: new URL("@/assets/images/common/prizeplanbackground.jpeg", import.meta.url).href,

};

export default IMAGES;
