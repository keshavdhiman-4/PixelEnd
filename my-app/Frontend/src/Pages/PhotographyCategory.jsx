import { useNavigate } from "react-router-dom";
import Menubar2 from "../Components/Menubar/Menubar2";
import Image from "../Components/Image/Image";
import "../Components/ImageGrid/ImageGrid.css";
import { imageData, photographyCategories } from "../data/imageData";

export default function PhotographyCategory({ categoryKey }) {
  const navigate = useNavigate();
  const ids = photographyCategories[categoryKey] || [];
  const images = ids
    .map((id) => imageData.find((img) => img.id === id))
    .filter(Boolean);

  return (
    <>
      <Menubar2 />
      <div className="grid">
        {images.map((image) => (
          <Image
            key={image.id}
            imageID={image.id}
            image={image.src}
            title={image.title}
            author={image.author}
            onClick={() => navigate(`/showcase/${image.id}`)}
          />
        ))}
      </div>
    </>
  );
}
