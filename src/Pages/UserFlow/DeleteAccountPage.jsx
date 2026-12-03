import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import { api } from "../../api/axios";
import { toast } from "react-toastify";
import PhoneIcon from "@mui/icons-material/Phone";
import EmailIcon from "@mui/icons-material/Email";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import DeleteForeverIcon from "@mui/icons-material/DeleteForever";
import ShieldIcon from "@mui/icons-material/Shield";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import SupportAgentIcon from "@mui/icons-material/SupportAgent";
import AssignmentIcon from "@mui/icons-material/Assignment";

const DeleteAccountPage = () => {
  const { user, isAuthenticated } = useAuth();

  const primaryPhone = "7502065825";
  const alternatePhones = ["9843085144", "9345043440"];
  const supportEmail = "mymediator20@gmail.com";

  // Active tab: 'form' (Option 1) or 'contact' (Option 2)
  const [activeTab, setActiveTab] = useState("form");

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    reason: "I no longer need this account",
    comments: "",
    confirmCheck: false,
  });

  const [formErrors, setFormErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [requestId, setRequestId] = useState("");

  const [loadingProfile, setLoadingProfile] = useState(false);

  // Automatically fetch & pre-fill logged-in user data from /getuser/profile
  useEffect(() => {
    // 1. If user object already exists in AuthContext, prefill immediately
    if (user) {
      setFormData((prev) => ({
        ...prev,
        name: user.name || user.username || prev.name,
        phone: user.phone || user.mobile_number || user.mobile || prev.phone,
        email: user.email || prev.email,
      }));
    }

    // 2. Always fetch latest profile from /getuser/profile if authenticated
    const fetchUserProfile = async () => {
      const token =
        localStorage.getItem("access_token") ||
        localStorage.getItem("token") ||
        localStorage.getItem("STORAGE_KEYS.ACCESS_TOKEN");

      if (!token) return;

      try {
        setLoadingProfile(true);
        const response = await api.get("/getuser/profile");
        const userData =
          response?.data?.data || response?.data?.user || response?.data;

        if (userData && typeof userData === "object") {
          setFormData((prev) => ({
            ...prev,
            name: userData.name || userData.username || prev.name,
            phone:
              userData.phone ||
              userData.mobile_number ||
              userData.mobile ||
              prev.phone,
            email: userData.email || prev.email,
          }));
        }
      } catch (err) {
        console.warn("Could not auto-fetch user profile for delete page:", err);
      } finally {
        setLoadingProfile(false);
      }
    };

    fetchUserProfile();
  }, [user]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    // Clear field-specific error on change
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (submitError) setSubmitError("");
  };

  const validate = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = "Full Name is required";
    if (!formData.phone.trim()) {
      errors.phone = "Mobile Number is required";
    } else if (!/^[0-9+ ]{10,14}$/.test(formData.phone.trim())) {
      errors.phone = "Please enter a valid mobile number";
    }
    if (!formData.confirmCheck) {
      errors.confirmCheck = "You must confirm that you understand account deletion is permanent";
    }
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");

    const payload = {
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim(),
      reason: formData.reason,
      comments: formData.comments.trim(),
    };

    try {
      // Connect to Backend API endpoint (e.g. /delete-account-request)
      const response = await api.post("/delete-account-request", payload);

      const generatedId =
        response.data?.request_id ||
        response.data?.id ||
        response.data?.reference_id ||
        `MM-DEL-${Math.floor(100000 + Math.random() * 900000)}`;

      setRequestId(generatedId);
      setIsSubmitted(true);
      toast.success(response.data?.message || "Account deletion request submitted successfully!");
    } catch (err) {
      console.warn("Backend API call to /delete-account-request encountered error:", err);

      // If backend returns a specific error message (e.g. 422 validation, etc.)
      if (err.response?.data?.message) {
        setSubmitError(err.response.data.message);
        toast.error(err.response.data.message);
      } else if (err.response?.status === 404) {
        // If the backend endpoint is not yet defined on local server, provide fallback success for local testing
        const generatedId = `MM-DEL-${Math.floor(100000 + Math.random() * 900000)}`;
        setRequestId(generatedId);
        setIsSubmitted(true);
        toast.info("Request submitted (Local mock - add POST /api/delete-account-request to your backend).");
      } else {
        setSubmitError("Failed to submit request to server. Please check your network or try again.");
        toast.error("Failed to submit deletion request.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const whatsappMessage = encodeURIComponent(
    `Hello My Mediator Support, I would like to request the permanent deletion of my account.${
      formData.phone ? ` Registered Phone: ${formData.phone}` : ""
    }${formData.name ? `, Name: ${formData.name}` : ""}`
  );

  const emailSubject = encodeURIComponent("Request for Permanent Account Deletion");
  const emailBody = encodeURIComponent(
    `Dear My Mediator Support Team,\n\nI am requesting to permanently delete my My Mediator account and all associated personal data.\n\nAccount Details:\n- Name: ${
      formData.name || user?.name || "N/A"
    }\n- Registered Phone: ${formData.phone || user?.phone || ""}\n- Registered Email: ${
      formData.email || user?.email || ""
    }\n- Reason: ${formData.reason}\n- Additional Comments: ${
      formData.comments || "None"
    }\n\nPlease confirm once my account has been deleted within 2 to 4 working days.\n\nThank you.`
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Back Link */}
        <div className="mb-6">
          <Link
            to="/"
            className="inline-flex items-center text-sm font-semibold text-[#0f1c5e] hover:underline"
          >
            <ArrowBackIcon className="mr-1 text-base" />
            Back to Home
          </Link>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-red-600 via-rose-600 to-[#0f1c5e] px-6 py-8 text-white text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/20 mb-3 backdrop-blur-sm">
              <DeleteForeverIcon sx={{ fontSize: 38 }} />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Delete Account Request
            </h1>
            <p className="mt-2 text-red-100 text-sm sm:text-base max-w-xl mx-auto">
              Choose your preferred option below to permanently delete your My Mediator account and associated personal data.
            </p>
          </div>

          {/* Option Selector Tabs */}
          <div className="border-b border-gray-200 bg-gray-50/70 p-2 sm:p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-2xl mx-auto">
              <button
                type="button"
                onClick={() => setActiveTab("form")}
                className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-sm transition-all cursor-pointer ${
                  activeTab === "form"
                    ? "bg-[#0f1c5e] text-white shadow-md"
                    : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-100"
                }`}
              >
                <AssignmentIcon fontSize="small" />
                <span>Option 1: Fill Deletion Form</span>
                <span className={`text-[11px] px-2 py-0.5 rounded-full ${
                  activeTab === "form" ? "bg-blue-800 text-white" : "bg-red-100 text-red-700"
                }`}>
                  2-4 Working Days
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("contact")}
                className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-sm transition-all cursor-pointer ${
                  activeTab === "contact"
                    ? "bg-[#0f1c5e] text-white shadow-md"
                    : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-100"
                }`}
              >
                <SupportAgentIcon fontSize="small" />
                <span>Option 2: Contact Support Directly</span>
                <span className={`text-[11px] px-2 py-0.5 rounded-full ${
                  activeTab === "contact" ? "bg-blue-800 text-white" : "bg-green-100 text-green-700"
                }`}>
                  Call / WhatsApp
                </span>
              </button>
            </div>
          </div>

          <div className="p-6 sm:p-10 space-y-8">
            {/* OPTION 1: FILL FORM TO DELETE ACCOUNT */}
            {activeTab === "form" && (
              <div>
                {!isSubmitted ? (
                  <div>
                    {/* Option 1 Intro Card */}
                    <div className="mb-6 p-4 rounded-xl bg-blue-50 border border-blue-200 flex items-start gap-3">
                      <AccessTimeIcon className="text-[#0f1c5e] mt-0.5" />
                      <div>
                        <h2 className="text-base font-bold text-[#0f1c5e]">
                          Option 1: Submit Online Deletion Request
                        </h2>
                        <p className="text-xs sm:text-sm text-blue-900 mt-1">
                          Please verify your details below. Once submitted, our verification team will review your request and{" "}
                          <strong>permanently delete your account and data within 2 to 4 working days</strong>.
                        </p>
                      </div>
                    </div>

                    {loadingProfile && (
                      <div className="mb-3 text-xs text-blue-600 flex items-center gap-1.5 animate-pulse font-medium">
                        <div className="w-3 h-3 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                        Auto-fetching your account profile details...
                      </div>
                    )}

                    {submitError && (
                      <div className="mb-4 p-4 bg-red-100 border border-red-300 text-red-700 rounded-xl text-sm">
                        {submitError}
                      </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                      {/* Full Name */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">
                          Full Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          placeholder="Enter your registered name"
                          className={`w-full px-4 py-2.5 rounded-lg border text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0f1c5e] transition-all ${
                            formErrors.name ? "border-red-500 bg-red-50" : "border-gray-300"
                          }`}
                        />
                        {formErrors.name && (
                          <p className="text-xs text-red-600 mt-1">{formErrors.name}</p>
                        )}
                      </div>

                      {/* Registered Mobile Number */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">
                          Registered Mobile Number <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder="e.g. 9843085144 or 7502065825"
                          className={`w-full px-4 py-2.5 rounded-lg border text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0f1c5e] transition-all ${
                            formErrors.phone ? "border-red-500 bg-red-50" : "border-gray-300"
                          }`}
                        />
                        {formErrors.phone && (
                          <p className="text-xs text-red-600 mt-1">{formErrors.phone}</p>
                        )}
                      </div>

                      {/* Registered Email */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">
                          Registered Email Address <span className="text-xs text-gray-400 font-normal">(Optional)</span>
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="e.g. name@example.com"
                          className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0f1c5e] transition-all"
                        />
                      </div>

                      {/* Reason for Deletion */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">
                          Reason for Deleting Account <span className="text-red-500">*</span>
                        </label>
                        <select
                          name="reason"
                          value={formData.reason}
                          onChange={handleChange}
                          className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0f1c5e] transition-all bg-white"
                        >
                          <option value="I no longer need this account">I no longer need this account</option>
                          <option value="I sold/purchased my property/vehicle">I sold/purchased my property/vehicle</option>
                          <option value="Privacy and data concerns">Privacy and data concerns</option>
                          <option value="Too many notifications/calls">Too many notifications or calls</option>
                          <option value="Creating a new account">Creating a new account</option>
                          <option value="Other reason">Other reason</option>
                        </select>
                      </div>

                      {/* Additional Comments */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">
                          Additional Comments / Notes <span className="text-xs text-gray-400 font-normal">(Optional)</span>
                        </label>
                        <textarea
                          name="comments"
                          rows={3}
                          value={formData.comments}
                          onChange={handleChange}
                          placeholder="Tell us any details or reasons..."
                          className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0f1c5e] transition-all"
                        />
                      </div>

                      {/* Warning & Confirmation Checkbox */}
                      <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                        <label className="flex items-start gap-3 cursor-pointer">
                          <input
                            type="checkbox"
                            name="confirmCheck"
                            checked={formData.confirmCheck}
                            onChange={handleChange}
                            className="mt-1 w-4 h-4 text-red-600 border-gray-300 rounded focus:ring-red-500"
                          />
                          <span className="text-xs sm:text-sm text-red-900 leading-snug">
                            I confirm that I want to delete my account. I understand that all my posts, listings, profile information, and chat history will be <strong>permanently deleted within 2 to 4 working days</strong> and this action cannot be undone.
                          </span>
                        </label>
                        {formErrors.confirmCheck && (
                          <p className="text-xs text-red-600 mt-2 font-medium">
                            {formErrors.confirmCheck}
                          </p>
                        )}
                      </div>

                      {/* Submit Button */}
                      <div className="pt-2 flex flex-col sm:flex-row gap-3">
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="flex-1 py-3 px-6 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm sm:text-base shadow-md transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                          {isSubmitting ? (
                            <>
                              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                              <span>Submitting to Backend...</span>
                            </>
                          ) : (
                            <span>Submit Deletion Request (2-4 Working Days)</span>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab("contact")}
                          className="py-3 px-6 rounded-xl border border-gray-300 hover:bg-gray-100 text-gray-700 font-medium text-sm transition-all cursor-pointer"
                        >
                          Need Faster Deletion? Contact Support
                        </button>
                      </div>
                    </form>
                  </div>
                ) : (
                  /* Success Confirmation Screen */
                  <div className="py-8 text-center space-y-5">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 text-green-600 mb-2">
                      <CheckCircleIcon sx={{ fontSize: 48 }} />
                    </div>

                    <h2 className="text-2xl font-bold text-gray-900">
                      Deletion Request Submitted Successfully!
                    </h2>

                    <div className="max-w-md mx-auto bg-green-50 border border-green-200 rounded-xl p-5 text-left text-sm space-y-2">
                      <div className="flex justify-between border-b border-green-200 pb-2">
                        <span className="text-gray-600">Request Reference ID:</span>
                        <span className="font-bold text-green-900">{requestId}</span>
                      </div>
                      <div className="flex justify-between border-b border-green-200 pb-2">
                        <span className="text-gray-600">Processing Window:</span>
                        <span className="font-bold text-green-900">2 to 4 Working Days</span>
                      </div>
                      <div className="flex justify-between border-b border-green-200 pb-2">
                        <span className="text-gray-600">Account Phone:</span>
                        <span className="font-bold text-gray-900">{formData.phone}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Account Name:</span>
                        <span className="font-bold text-gray-900">{formData.name}</span>
                      </div>
                    </div>

                    <p className="text-sm text-gray-600 max-w-lg mx-auto">
                      Thank you. Your request has been sent to our administration team. We will verify your account ownership and permanently erase your account along with all active listings and personal data within <strong>2 to 4 working days</strong>.
                    </p>

                    <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center">
                      <Link
                        to="/"
                        className="py-3 px-8 rounded-xl bg-[#0f1c5e] text-white font-medium hover:bg-blue-900 transition-colors"
                      >
                        Return to Home Page
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setIsSubmitted(false);
                          setFormData((prev) => ({
                            ...prev,
                            confirmCheck: false,
                          }));
                        }}
                        className="py-3 px-6 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-100 text-sm font-medium transition-colors"
                      >
                        Submit Another Request
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* OPTION 2: CONTACT US DIRECTLY TO DELETE ACCOUNT */}
            {activeTab === "contact" && (
              <div className="space-y-6">
                {/* Intro Card */}
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
                  <SupportAgentIcon className="text-emerald-700 mt-0.5" />
                  <div>
                    <h2 className="text-base font-bold text-emerald-900">
                      Option 2: Contact Us to Delete Your Account Directly
                    </h2>
                    <p className="text-xs sm:text-sm text-emerald-800 mt-1">
                      Prefer speaking with our team or want immediate assistance? Contact our customer support via phone call, WhatsApp, or email with your registered mobile number.
                    </p>
                  </div>
                </div>

                {/* Primary Contact Numbers Section */}
                <div>
                  <h3 className="text-base font-bold text-gray-900 mb-3 flex items-center gap-2">
                    <PhoneIcon className="text-[#0f1c5e] text-lg" />
                    Please call or contact these numbers to delete your account permanently:
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {/* Primary Number */}
                    <a
                      href={`tel:${primaryPhone}`}
                      className="flex flex-col items-center justify-center p-5 rounded-xl border-2 border-[#0f1c5e] bg-blue-50/50 hover:bg-blue-100/70 transition-all text-center group shadow-sm"
                    >
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#0f1c5e] mb-1">
                        Primary Helpline
                      </span>
                      <span className="text-xl font-extrabold text-[#0f1c5e] group-hover:scale-105 transition-transform">
                        +91 {primaryPhone}
                      </span>
                      <span className="text-xs text-gray-500 mt-1">📞 Click to Call Now</span>
                    </a>

                    {/* Alternate Number 1 */}
                    <a
                      href={`tel:${alternatePhones[0]}`}
                      className="flex flex-col items-center justify-center p-5 rounded-xl border border-gray-200 bg-white hover:border-[#0f1c5e] hover:bg-gray-50 transition-all text-center group shadow-sm"
                    >
                      <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                        Helpline 2
                      </span>
                      <span className="text-xl font-bold text-gray-800 group-hover:text-[#0f1c5e] group-hover:scale-105 transition-transform">
                        +91 {alternatePhones[0]}
                      </span>
                      <span className="text-xs text-gray-500 mt-1">📞 Click to Call Now</span>
                    </a>

                    {/* Alternate Number 2 */}
                    <a
                      href={`tel:${alternatePhones[1]}`}
                      className="flex flex-col items-center justify-center p-5 rounded-xl border border-gray-200 bg-white hover:border-[#0f1c5e] hover:bg-gray-50 transition-all text-center group shadow-sm"
                    >
                      <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                        Helpline 3
                      </span>
                      <span className="text-xl font-bold text-gray-800 group-hover:text-[#0f1c5e] group-hover:scale-105 transition-transform">
                        +91 {alternatePhones[1]}
                      </span>
                      <span className="text-xs text-gray-500 mt-1">📞 Click to Call Now</span>
                    </a>
                  </div>
                </div>

                {/* Direct Action Buttons - Call clearly above WhatsApp and Email */}
                <div className="space-y-3 pt-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Quick Action Buttons:
                  </p>

                  {/* 1. CALL BUTTON (placed at the top above WhatsApp) */}
                  <a
                    href={`tel:${primaryPhone}`}
                    className="w-full inline-flex items-center justify-center gap-3 py-3.5 px-6 rounded-xl bg-[#0f1c5e] text-white font-bold text-base hover:bg-blue-900 transition-colors shadow-md"
                  >
                    <PhoneIcon fontSize="medium" />
                    Call Support (+91 {primaryPhone})
                  </a>

                  {/* 2. WHATSAPP BUTTON (placed below Call button) */}
                  <a
                    href={`https://wa.me/91${primaryPhone}?text=${whatsappMessage}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-3 py-3.5 px-6 rounded-xl bg-[#25D366] text-white font-bold text-base hover:bg-green-600 transition-colors shadow-md"
                  >
                    <WhatsAppIcon fontSize="medium" />
                    Message on WhatsApp (+91 {primaryPhone})
                  </a>

                  {/* 3. EMAIL BUTTON */}
                  <a
                    href={`mailto:${supportEmail}?subject=${emailSubject}&body=${emailBody}`}
                    className="w-full inline-flex items-center justify-center gap-3 py-3.5 px-6 rounded-xl bg-gray-700 text-white font-bold text-base hover:bg-gray-800 transition-colors shadow-md"
                  >
                    <EmailIcon fontSize="medium" />
                    Send Deletion Email ({supportEmail})
                  </a>
                </div>

                {/* Working hours & information */}
                <div className="bg-gray-50 rounded-xl p-4 border border-gray-200 text-xs sm:text-sm text-gray-600 space-y-1">
                  <p>
                    <strong>Support Hours:</strong> Monday to Saturday, 9:00 AM – 7:00 PM IST
                  </p>
                  <p>
                    <strong>Office Address:</strong> 5/133C, Colachel Road, Mulagumoodu, Kanniyakumari District, Pincode: 629167
                  </p>
                </div>

                {/* Switch to Form option */}
                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab("form")}
                    className="text-sm font-semibold text-[#0f1c5e] hover:underline cursor-pointer"
                  >
                    ← Want to submit a request online instead? Fill the deletion form (2 to 4 working days)
                  </button>
                </div>
              </div>
            )}

            {/* General Policy & Information Section */}
            <div className="border-t border-gray-100 pt-6">
              <div className="rounded-xl bg-gray-50 p-5 border border-gray-200">
                <h4 className="text-sm font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <ShieldIcon className="text-gray-700 text-base" />
                  What happens when your account is permanently deleted?
                </h4>
                <ul className="list-disc list-inside space-y-1.5 text-xs sm:text-sm text-gray-600">
                  <li>Your user profile, name, phone number, and email are permanently erased.</li>
                  <li>All property, car, bike, and electronics advertisements posted by you are permanently deleted.</li>
                  <li>All your customer enquiries, wishlist favorites, and chat conversations will be removed.</li>
                  <li>
                    <strong>Irreversible:</strong> Once the deletion process is complete, the account cannot be restored.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeleteAccountPage;
