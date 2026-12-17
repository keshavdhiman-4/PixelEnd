import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { Pencil } from "lucide-react";
import "./Dashboard.css";
import { Link, useNavigate } from "react-router-dom";
import { apiUrl } from "../../api/client";
import { imageData } from "../../data/imageData";

const Dashboard = () => {
  const { username, token, isLoggedIn } = useAuth();
  const navigate = useNavigate();

  const [profilePicture, setProfilePicture] = useState("/assets/default-user.png");
  const [boughtCreationsCount, setBoughtCreationsCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [likeCount, setLikeCount] = useState(0);
  const [uploadCount, setUploadCount] = useState(0);
  const [boughtCreations, setBoughtCreations] = useState([]);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [likedItems, setLikedItems] = useState([]);
  const [uploadedCreations, setUploadedCreations] = useState([]);
  const [activeSection, setActiveSection] = useState("boughtCreations");

  useEffect(() => {
    const activeToken = token || localStorage.getItem("token");
    if (!activeToken) {
      navigate("/login");
      return;
    }

    fetch(apiUrl("/api/user/dashboard"), {
      headers: { Authorization: `Bearer ${activeToken}` },
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((data) => {
        setBoughtCreationsCount(data.boughtCreationsCount || 0);
        setWishlistCount(data.wishlistCount || 0);
        setLikeCount(data.likeCount || 0);
        setUploadCount(data.uploadCount || 0);
        setBoughtCreations(data.boughtCreations || []);
        setWishlistItems(data.wishlist || []);
        setLikedItems(data.like || []);
        setUploadedCreations(data.uploadedCreations || []);
      })
      .catch((error) => {
        console.error("Error fetching dashboard data:", error);
      });

    fetch(apiUrl("/api/user/profile-picture"), {
      headers: { Authorization: `Bearer ${activeToken}` },
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((data) => {
        setProfilePicture(data.profilePicture || "/assets/default-user.png");
      })
      .catch((error) => {
        console.error("Error fetching profile picture:", error);
      });
  }, [token, isLoggedIn, navigate]);

  const handleProfilePictureChange = async (e) => {
    const file = e.target.files[0];
    const activeToken = token || localStorage.getItem("token");
    if (file && activeToken) {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64Image = reader.result;

        try {
          const response = await fetch(apiUrl("/api/user/profile-picture"), {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${activeToken}`,
            },
            body: JSON.stringify({ profilePicture: base64Image }),
          });

          if (response.ok) {
            setProfilePicture(base64Image);
          } else {
            console.error("Failed to update profile picture.");
          }
        } catch (error) {
          console.error("Error:", error);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const resolveStaticIds = (ids) =>
    ids
      .map((id) => imageData.find((img) => String(img.id) === String(id)))
      .filter(Boolean);

  return (
    <div className="parent">
      <div className="dashboard-container">
        <div className="profile-section">
          <div className="cover-photo"></div>
          <div className="profile-info">
            <div className="profile-picture-container">
              <img src={profilePicture} alt="Profile" className="profile-picture" />
              <input
                type="file"
                id="profilePictureInput"
                onChange={handleProfilePictureChange}
                accept="image/*"
                hidden
              />
              <label htmlFor="profilePictureInput" className="change-picture-btn">
                <Pencil size={16} />
              </label>
            </div>
            <div className="username-container">
              <h2 className="username">{username}</h2>
              <p className="user-stats">
                <span>{boughtCreationsCount} Creations Bought</span> |{" "}
                <span>{likeCount} Activities</span>
              </p>
            </div>
            <div className="upload">
              <Link to="/upload">
                <button>Upload your creation</button>
              </Link>
            </div>
          </div>
        </div>

        <div className="sections">
          <div
            className={`section-card ${activeSection === "boughtCreations" ? "active" : ""}`}
            onClick={() => setActiveSection("boughtCreations")}
          >
            <h3>Bought Creations</h3>
            <p>{boughtCreationsCount} creations bought.</p>
          </div>
          <div
            className={`section-card ${activeSection === "uploadedCreations" ? "active" : ""}`}
            onClick={() => setActiveSection("uploadedCreations")}
          >
            <h3>Uploaded Creations</h3>
            <p>{uploadCount} creations uploaded.</p>
          </div>
          <div
            className={`section-card ${activeSection === "wishlist" ? "active" : ""}`}
            onClick={() => setActiveSection("wishlist")}
          >
            <h3>Wishlist</h3>
            <p>{wishlistCount} creations added to wishlist.</p>
          </div>
          <div
            className={`section-card ${activeSection === "activity" ? "active" : ""}`}
            onClick={() => setActiveSection("activity")}
          >
            <h3>Activity</h3>
            <p>{likeCount} creations are liked by you.</p>
          </div>
        </div>

        {activeSection === "uploadedCreations" && uploadedCreations.length > 0 && (
          <div className="sections">
            {uploadedCreations.map((item) => (
              <div
                key={item._id}
                className="section-card"
                onClick={() => navigate(`/showcase/${item._id}`)}
              >
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  style={{ width: "100%", height: "140px", objectFit: "cover", borderRadius: "8px", marginBottom: "8px" }}
                />
                <h3>{item.title}</h3>
                <p>{item.category}</p>
              </div>
            ))}
          </div>
        )}

        {activeSection === "wishlist" && resolveStaticIds(wishlistItems).length > 0 && (
          <div className="sections">
            {resolveStaticIds(wishlistItems).map((item) => (
              <div
                key={item.id}
                className="section-card"
                onClick={() => navigate(`/showcase/${item.id}`)}
              >
                <img
                  src={item.src}
                  alt={item.title}
                  style={{ width: "100%", height: "140px", objectFit: "cover", borderRadius: "8px", marginBottom: "8px" }}
                />
                <h3>{item.title}</h3>
                <p>by {item.author}</p>
              </div>
            ))}
          </div>
        )}

        {activeSection === "activity" && resolveStaticIds(likedItems).length > 0 && (
          <div className="sections">
            {resolveStaticIds(likedItems).map((item) => (
              <div
                key={item.id}
                className="section-card"
                onClick={() => navigate(`/showcase/${item.id}`)}
              >
                <img
                  src={item.src}
                  alt={item.title}
                  style={{ width: "100%", height: "140px", objectFit: "cover", borderRadius: "8px", marginBottom: "8px" }}
                />
                <h3>{item.title}</h3>
                <p>by {item.author}</p>
              </div>
            ))}
          </div>
        )}

        {activeSection === "boughtCreations" && resolveStaticIds(boughtCreations).length > 0 && (
          <div className="sections">
            {resolveStaticIds(boughtCreations).map((item, idx) => (
              <div
                key={`${item.id}-${idx}`}
                className="section-card"
                onClick={() => navigate(`/showcase/${item.id}`)}
              >
                <img
                  src={item.src}
                  alt={item.title}
                  style={{ width: "100%", height: "140px", objectFit: "cover", borderRadius: "8px", marginBottom: "8px" }}
                />
                <h3>{item.title}</h3>
                <p>by {item.author}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
