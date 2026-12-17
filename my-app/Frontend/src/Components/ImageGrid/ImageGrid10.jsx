import React from "react";
import Image from "../Image/Image";
import './ImageGrid.css';
import { useNavigate } from "react-router-dom";
import { imageData } from "../../data/imageData";


const ImageGrid10 = ({userLoggedIn}) => {  
  const navigate = useNavigate();
  const handleClick = (id) => {
    navigate(`/showcase/${id}`);
  };
  const images = imageData.filter(img => img.id >= 109 && img.id <= 120);
  return (
    <div className="grid">
      {images.map((image) => (
        <Image key={image.id} imageID={image.id} image={image.src} title={image.title} author={image.author} isLoggedIn={userLoggedIn} onClick={() => handleClick(image.id)}/>
      ))}
    </div>
  );
};

export default ImageGrid10; 