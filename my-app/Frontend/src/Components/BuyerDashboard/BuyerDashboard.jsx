import React, { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import "./BuyerDashboard.css";
import axios from "axios";
import { apiUrl } from "../../api/client";
import { imageData } from "../../data/imageData";

const BuyerDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const token = localStorage.getItem("token");

  const [selectedFormat, setSelectedFormat] = useState("JPEG");
  const [selectedQuality, setSelectedQuality] = useState("Standard");
  const [price, setPrice] = useState(10);
  const [isPaymentSuccessful, setIsPaymentSuccessful] = useState(false);

  const staticImage = imageData.find((img) => String(img.id) === String(id));

  const formatOptions = [
    { label: "JPEG", price: 10 },
    { label: "PNG", price: 15 },
    { label: "TIFF", price: 20 },
  ];

  const qualityOptions = [
    { label: "Standard", price: 0 },
    { label: "High", price: 5 },
    { label: "Ultra", price: 10 },
  ];

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    if (queryParams.get("success") === "true") {
      setIsPaymentSuccessful(true);
      localStorage.removeItem("paymentSuccess");
    } else {
      const isPaymentDone = localStorage.getItem("paymentSuccess") === "true";
      if (isPaymentDone) {
        setIsPaymentSuccessful(true);
        localStorage.removeItem("paymentSuccess");
      }
    }
  }, [location.search]);

  const handleFormatChange = (format) => {
    const selected = formatOptions.find((f) => f.label === format);
    setSelectedFormat(format);
    setPrice(selected.price + qualityOptions.find((q) => q.label === selectedQuality).price);
  };

  const handleQualityChange = (quality) => {
    const selected = qualityOptions.find((q) => q.label === quality);
    setSelectedQuality(quality);
    setPrice(formatOptions.find((f) => f.label === selectedFormat).price + selected.price);
  };

  const handlePayment = () => {
    navigate(`/pay/${id}`);
  };

  const handleBuy = async () => {
    if (!token) return;
    try {
      await axios.post(
        apiUrl("/api/user/buy"),
        { imageId: id },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
    } catch (error) {
      console.error("Error processing purchase:", error.response ? error.response.data : error.message);
    }
  };

  const handleDownload = async () => {
    if (!isPaymentSuccessful) {
      alert("Please complete the payment to download the image.");
      return;
    }

    try {
      let blob;
      if (staticImage?.src) {
        const response = await fetch(staticImage.src);
        if (!response.ok) {
          throw new Error(`Asset fetch failed with status ${response.status}`);
        }
        blob = await response.blob();
      } else {
        const response = await fetch(
          apiUrl(`/api/download/${id}?format=${selectedFormat.toLowerCase()}`),
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );
        if (!response.ok) {
          throw new Error(`Download failed with status ${response.status}`);
        }
        blob = await response.blob();
      }

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `image-${id}.${selectedFormat.toLowerCase()}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      await handleBuy();
      navigate(`/showcase/${id}`);
    } catch (error) {
      console.error("Error downloading the image:", error);
      alert("An error occurred while downloading. Please try again.");
    }
  };

  return (
    <div className="parent">
      <div className="dashboard-wrapper">
        <h1>Buyer Dashboard</h1>
        <div className="options-container">
          <div className="option-group">
            <h3>Select Format</h3>
            {formatOptions.map((option) => (
              <label key={option.label}>
                <input
                  type="radio"
                  name="format"
                  value={option.label}
                  checked={selectedFormat === option.label}
                  onChange={() => handleFormatChange(option.label)}
                />
                {option.label} (${option.price})
              </label>
            ))}
          </div>

          <div className="option-group">
            <h3>Select Quality</h3>
            {qualityOptions.map((option) => (
              <label key={option.label}>
                <input
                  type="radio"
                  name="quality"
                  value={option.label}
                  checked={selectedQuality === option.label}
                  onChange={() => handleQualityChange(option.label)}
                />
                {option.label} (+${option.price})
              </label>
            ))}
          </div>
        </div>

        <div className="summary">
          <h3>Order Summary</h3>
          <p>
            Format: <strong>{selectedFormat}</strong>
          </p>
          <p>
            Quality: <strong>{selectedQuality}</strong>
          </p>
          <p>
            Total Price: <strong>${price}</strong>
          </p>
        </div>

        <div className="actions2">
          <button onClick={handlePayment} disabled={isPaymentSuccessful}>
            {isPaymentSuccessful ? "Payment Completed" : "Pay Now"}
          </button>
          <button onClick={handleDownload}>Download</button>
        </div>
      </div>
    </div>
  );
};

export default BuyerDashboard;
