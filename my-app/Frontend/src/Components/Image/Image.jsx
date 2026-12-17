import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import './Image.css';
import { useAuth } from "../../context/AuthContext";
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import axios from "axios";
import { apiUrl } from "../../api/client";

const Image = ({ image, title, author, onClick, imageID }) => {
  const navigate = useNavigate();
  const { isLoggedIn, token } = useAuth();
  const [isLiked, setIsLiked] = useState(false);
  const [isAddedToCart, setIsAddedToCart] = useState(false);
  const [comments, setComments] = useState([]);

  useEffect(() => {
    if (!imageID) return;

    let cancelled = false;

    axios
      .get(apiUrl(`/api/comment/${imageID}`))
      .then((res) => {
        if (!cancelled) setComments(res.data || []);
      })
      .catch((err) => console.error("Error loading comments:", err));

    const activeToken = token || localStorage.getItem("token");
    if (!isLoggedIn || !activeToken) {
      setIsLiked(false);
      setIsAddedToCart(false);
      return () => {
        cancelled = true;
      };
    }

    const headers = { Authorization: `Bearer ${activeToken}` };

    Promise.all([
      axios.get(apiUrl(`/api/like/${imageID}`), { headers }),
      axios.get(apiUrl(`/api/cart/${imageID}`), { headers }),
    ])
      .then(([likeRes, cartRes]) => {
        if (!cancelled) {
          setIsLiked(Boolean(likeRes.data?.liked));
          setIsAddedToCart(Boolean(cartRes.data?.added));
        }
      })
      .catch((err) => {
        console.error("Error loading initial data:", err);
      });

    return () => {
      cancelled = true;
    };
  }, [isLoggedIn, token, imageID]);

  const handleLike = async (e) => {
    e.stopPropagation();

    const activeToken = token || localStorage.getItem("token");
    if (!isLoggedIn || !activeToken) {
      navigate("/login");
      return;
    }

    const previousState = isLiked;
    setIsLiked(!previousState);

    try {
      const response = await axios.post(
        apiUrl("/api/like"),
        { imageId: imageID },
        { headers: { Authorization: `Bearer ${activeToken}` } }
      );
      setIsLiked(Boolean(response.data?.liked));
    } catch (err) {
      console.error("Error updating like:", err);
      setIsLiked(previousState);
      alert("An error occurred while updating the like. Please try again.");
    }
  };

  const handleComment = async (e) => {
    e.stopPropagation();

    const activeToken = token || localStorage.getItem("token");
    if (!isLoggedIn || !activeToken) {
      navigate("/login");
      return;
    }

    const comment = prompt("Add your comment:");
    if (!comment || !comment.trim()) return;

    try {
      const { data } = await axios.post(
        apiUrl("/api/comment"),
        { imageId: imageID, comment: comment.trim() },
        { headers: { Authorization: `Bearer ${activeToken}` } }
      );
      setComments((prevComments) => [data, ...prevComments]);
    } catch (err) {
      console.error("Error saving comment:", err);
    }
  };

  const handleAddToCart = async (e) => {
    e.stopPropagation();

    const activeToken = token || localStorage.getItem("token");
    if (!isLoggedIn || !activeToken) {
      navigate("/login");
      return;
    }

    const previousState = isAddedToCart;
    setIsAddedToCart(!previousState);

    try {
      const { data } = await axios.post(
        apiUrl("/api/cart"),
        { imageId: imageID },
        { headers: { Authorization: `Bearer ${activeToken}` } }
      );
      setIsAddedToCart(Boolean(data?.added));
    } catch (err) {
      console.error("Error updating cart:", err);
      setIsAddedToCart(previousState);
    }
  };

  return (
    <div className="image" onClick={onClick}>
      <img src={image} alt={title} className="w-full h-48 object-cover" />
      <div className="overlay">
        <div className="text">
          <h3>{title}</h3>
          <p>By {author}</p>
        </div>
        <div className="icons">
          <p onClick={handleLike}>
            {isLiked ? (
              <FavoriteIcon style={{ color: "red" }} />
            ) : (
              <FavoriteBorderIcon />
            )}
          </p>
          <p onClick={handleComment}>
            <ChatBubbleOutlineIcon />
          </p>
          <p onClick={handleAddToCart}>
            {isAddedToCart ? (
              <ShoppingCartIcon style={{ color: "pink" }} />
            ) : (
              <ShoppingCartOutlinedIcon />
            )}
          </p>
        </div>
      </div>
      {comments.length > 0 && (
        <div className="comments">
          {comments.map((comment, index) => (
            <div key={comment._id || index} className="comment">
              <small>{comment.comment}</small>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Image;
