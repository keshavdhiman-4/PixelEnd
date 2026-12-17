import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { imageData } from "../../data/imageData";
import "./Showcase.css";
import { useAuth } from "../../context/AuthContext";
import { apiUrl } from "../../api/client";

const Showcase = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isLoggedIn, token } = useAuth();

  const staticImage = imageData.find((img) => String(img.id) === String(id));
  const [remoteImage, setRemoteImage] = useState(null);
  const [loadingRemote, setLoadingRemote] = useState(!staticImage);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [scale, setScale] = useState(1);
  const [addedToWishlist, setAddedToWishlist] = useState(false);
  const imageRef = useRef(null);

  useEffect(() => {
    if (staticImage) {
      setLoadingRemote(false);
      return;
    }

    let cancelled = false;
    setLoadingRemote(true);
    fetch(apiUrl(`/api/creations/${id}`))
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data) {
          setRemoteImage({
            id: data._id,
            src: data.imageUrl,
            title: data.title,
            author: data.authorName || "PixelEnd Artist",
            groupId: null,
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingRemote(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, staticImage]);

  useEffect(() => {
    const activeToken = token || localStorage.getItem("token");
    if (!isLoggedIn || !activeToken || !id) return;

    fetch(apiUrl(`/api/user/wishlist/${id}`), {
      headers: { Authorization: `Bearer ${activeToken}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.wishlisted === "boolean") {
          setAddedToWishlist(data.wishlisted);
        }
      })
      .catch(() => {});
  }, [id, isLoggedIn, token]);

  const image = staticImage || remoteImage;

  if (loadingRemote) {
    return <p>Loading artwork...</p>;
  }

  if (!image) {
    return <p>Image not found</p>;
  }

  const handleEnterFullscreen = () => {
    setIsFullscreen(true);
    setScale(1);
  };

  const handleZoomClick = () => {
    setScale((prev) => (prev === 1 ? 2 : 1));
  };

  const handleWheel = (e) => {
    e.preventDefault();
    const newScale = Math.min(Math.max(0.5, scale + e.deltaY * -0.001), 3);
    setScale(newScale);
  };

  const handleCloseFullscreen = () => {
    setIsFullscreen(false);
    setScale(1);
  };

  const handleAddToWishlist = () => {
    const activeToken = token || localStorage.getItem("token");
    if (!isLoggedIn || !activeToken) {
      alert("Please log in to add items to your wishlist.");
      navigate("/login");
      return;
    }

    fetch(apiUrl("/api/user/wishlist"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${activeToken}`,
      },
      body: JSON.stringify({ imageId: image.id }),
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to update wishlist");
        }
        return res.json();
      })
      .then((data) => {
        setAddedToWishlist(Boolean(data.wishlisted));
      })
      .catch((error) => {
        console.error("Error updating wishlist:", error);
        alert("An error occurred. Please try again.");
      });
  };

  const handleDownload = () => {
    const activeToken = token || localStorage.getItem("token");
    if (!isLoggedIn || !activeToken) {
      navigate("/login");
      return;
    }

    navigate(`/buyer-dashboard/${image.id}`, {
      state: { imageId: image.id, src: image.src },
    });
  };

  return (
    <>
      <div className="back-button-wrapper">
        <button className="back-button" onClick={() => window.history.back()}>
          ← Back
        </button>
      </div>
      <div className="parent">
        <div className="showcase-wrapper">
          <div className="showcase-main">
            <div className="card">
              <div className="image-container">
                <img
                  src={image.src}
                  alt={image.title}
                  className="main-image zoomable"
                  onClick={handleEnterFullscreen}
                  style={{ cursor: "zoom-in" }}
                />
              </div>
              <div className="details">
                <div className="artist-info">
                  <img
                    className="artist-avatar"
                    src="/assets/artist.png"
                    alt="Artist"
                  />
                  <div className="text2">
                    <div className="headings">
                      <h2>{image.title}</h2>
                      <h3>by {image.author}</h3>
                    </div>
                    <div className="publish">
                      <p className="publish-date">Published: Mar 6, 2025</p>
                    </div>
                  </div>
                </div>
                <div className="stats">
                  <span>👁️ 122.6K Views</span>
                  <span>❤️ 243 Favorites</span>
                  <span>💬 13 Comments</span>
                </div>
                <div className="actions">
                  <button
                    onClick={handleAddToWishlist}
                    style={{
                      backgroundColor: addedToWishlist ? "#ff4081" : "",
                      color: addedToWishlist ? "white" : "",
                    }}
                  >
                    {addedToWishlist ? "Added to Wishlist" : "Add to Wishlist"}
                  </button>
                  <button onClick={handleDownload}>Download</button>
                </div>
              </div>
            </div>
          </div>

          {image.groupId && (
            <div className="related-section">
              <h3>More like this</h3>
              <div className="related-images">
                {imageData
                  .filter((img) => img.groupId === image.groupId && img.id !== image.id)
                  .map((img) => (
                    <img
                      key={img.id}
                      src={img.src}
                      alt={img.title}
                      className="related-thumb"
                      onClick={() => navigate(`/showcase/${img.id}`)}
                    />
                  ))}
              </div>
            </div>
          )}
        </div>

        {isFullscreen && (
          <div className="fullscreen-overlay" onWheel={handleWheel}>
            <span className="close-btn" onClick={handleCloseFullscreen}>
              ×
            </span>
            <img
              src={image.src}
              alt={image.title}
              className="fullscreen-image"
              style={{
                transform: `scale(${scale})`,
                cursor: scale === 1 ? "zoom-in" : "zoom-out",
              }}
              onClick={handleZoomClick}
              ref={imageRef}
            />
          </div>
        )}
      </div>
    </>
  );
};

export default Showcase;
