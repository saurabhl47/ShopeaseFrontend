import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import http from "../../api/http";

export default function ProductDetail() {
  const { productId } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    http
      .get(`/api/products/${productId}`)
      .then(({ data }) => setProduct(data))
      .catch((e) => setError(e?.message || "Product not found"))
      .finally(() => setLoading(false));
  }, [productId]);

  if (loading) return <div>Loading product...</div>;
  if (error) return <div>{error}</div>;
  if (!product) return null;

  return (
    <div style={{ maxWidth: 700, margin: "2rem auto", padding: 24, background: "white", borderRadius: 12 }}>
      <h2>{product.name}</h2>
      <p>
        <b>Category:</b> {product.category?.name || "-"}
      </p>
      <p>
        <b>Price:</b> ₹{Number(product.price || 0).toFixed(2)}
      </p>
      <p>
        <b>Stock:</b> {product.stock}
      </p>
      <p>
        <b>Company:</b> {product.company || "-"}
      </p>
      <p>
        <b>Description:</b> {product.description || "-"}
      </p>
      <Link to="/home/customer" className="btn btn-outline mt-4">
        Back to Home
      </Link>
    </div>
  );
}
