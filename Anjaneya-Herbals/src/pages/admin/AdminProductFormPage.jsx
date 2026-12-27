import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";
import { LedgerHead, LedgerLoading } from '../../components/admin/AdminUI';
import { adminApi, categoriesApi } from "../../services/api";
import {
  Upload,
  Image,
  Package,
  FileText,
  Tag,
  IndianRupee,
  Box,
  Percent,
  X,
  Save,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  Loader2,
  Layers,
  TrendingDown,
  Camera,
  Star,
  Shield,
  Hash,
  Plus,
  Minus,
} from "lucide-react";

const AdminProductFormPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [imagePreview, setImagePreview] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [additionalImages, setAdditionalImages] = useState([]);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    name: "",
    description: "",
    shortDescription: "",
    price: "",
    stock: "",
    categoryId: "",
    imageUrl: "",
    onSale: false,
    oldPrice: "",
    discountPercent: 0,
    weight: "",
    unit: "g",
    sku: "",
    featured: false,
    ingredients: "",
    benefits: "",
    usage: "",
  });

  useEffect(() => {
    fetchCategories();
    if (isEditing) {
      fetchProduct();
    }
    generateSKU();
  }, [id]);

  const fetchCategories = async () => {
    try {
      const data = await categoriesApi.getAll();
      setCategories(data);
    } catch (err) {
      console.error("Failed to fetch categories:", err);
    }
  };

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const product = await adminApi.getProductById(id);
      setForm({
        name: product.name || "",
        description: product.description || "",
        shortDescription: product.shortDescription || "",
        price: product.price || "",
        stock: product.stock || "",
        categoryId: product.categoryId || "",
        imageUrl: product.imageUrl || "",
        onSale: product.onSale || false,
        oldPrice: product.oldPrice || "",
        discountPercent: product.discountPercent || 0,
        weight: product.weight || "",
        unit: product.unit || "g",
        sku: product.sku || "",
        featured: product.featured || false,
        ingredients: product.ingredients || "",
        benefits: product.benefits || "",
        usage: product.usage || "",
      });
      setImagePreview(product.imageUrl);
      setAdditionalImages(product.additionalImages || []);
    } catch (err) {
      console.error("Failed to fetch product:", err);
    } finally {
      setLoading(false);
    }
  };

  const generateSKU = (force = false) => {
    if (force || (!isEditing && !form.sku)) {
      const timestamp = Date.now().toString(36);
      const random = Math.random().toString(36).substr(2, 5);
      const sku = `AH${timestamp}${random}`.toUpperCase();
      setForm((f) => ({ ...f, sku }));
    }
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file
    if (!file.type.startsWith("image/")) {
      setErrors({ ...errors, image: "Please select an image file" });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors({ ...errors, image: "Image must be less than 5MB" });
      return;
    }

    setSelectedImage(file);

    // Preview
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);

    // Upload to server
    try {
      setUploading(true);
      setErrors({ ...errors, image: null });
      const url = await adminApi.uploadImage(file, "products");
      setForm((f) => ({ ...f, imageUrl: url }));
    } catch (err) {
      setErrors({ ...errors, image: "Failed to upload image" });
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const handleAdditionalImage = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length + additionalImages.length > 4) {
      alert("Maximum 4 additional images allowed");
      return;
    }

    for (const file of files) {
      try {
        const url = await adminApi.uploadImage(file, "products/additional");
        setAdditionalImages((prev) => [...prev, { url, file }]);
      } catch (err) {
        console.error("Failed to upload additional image:", err);
      }
    }
  };

  const removeAdditionalImage = (index) => {
    setAdditionalImages((prev) => prev.filter((_, i) => i !== index));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Product name is required";
    if (!form.description.trim())
      newErrors.description = "Description is required";
    if (!form.price || parseFloat(form.price) <= 0)
      newErrors.price = "Valid price is required";
    if (!form.stock || parseInt(form.stock) < 0)
      newErrors.stock = "Valid stock quantity is required";
    if (!form.categoryId) newErrors.categoryId = "Category is required";
    if (!form.imageUrl && !isEditing)
      newErrors.image = "Product image is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const calculateDiscount = () => {
    if (form.oldPrice && form.price) {
      const old = parseFloat(form.oldPrice);
      const current = parseFloat(form.price);
      const discount = ((old - current) / old) * 100;
      return Math.round(discount);
    }
    return 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        shortDescription: form.shortDescription.trim(),
        price: parseFloat(form.price),
        stock: parseInt(form.stock),
        categoryId: parseInt(form.categoryId),
        imageUrl: form.imageUrl,
        onSale: form.onSale,
        oldPrice: form.oldPrice ? parseFloat(form.oldPrice) : null,
        discountPercent: calculateDiscount(),
        weight: form.weight,
        unit: form.unit,
        sku: form.sku.trim(),
        featured: form.featured,
        ingredients: form.ingredients.trim(),
        benefits: form.benefits.trim(),
        usage: form.usage.trim(),
        additionalImages: additionalImages.map((img) => img.url),
      };

      if (isEditing) {
        await adminApi.updateProduct(id, payload);
      } else {
        await adminApi.createProduct(payload);
      }

      navigate("/admin/products");
    } catch (err) {
      alert("Failed to save product");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEditing) {
    return (
      <AdminLayout>
<LedgerLoading label="Fetching the packet from the shelf…" />
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="mx-auto max-w-6xl">
        <button onClick={() => navigate("/admin/products")} className="btn-outline mb-5 px-4 py-2">
          <ArrowLeft size={18} /> Back to the shelf
        </button>
        <LedgerHead
          title={isEditing ? "Edit this packet" : "Write a new packet in"}
          sub={isEditing ? "Update the label, price and stock — the register keeps the rest." : "A new raw herb for the shelf, ground at our factory in Vijayawada."}
        >
          <span className={`stamp ${isEditing ? "stamp-terracotta" : "stamp-moss"}`}>
            {isEditing ? "Editing" : "New entry"}
          </span>
        </LedgerHead>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-8">
          {/* Left Column - Form */}
          <div className="lg:col-span-2 space-y-4 lg:space-y-8">
            <form onSubmit={handleSubmit} className="space-y-4 lg:space-y-8">
              {/* Basic Information Card */}
              <div className="ledger-section">
                <div className="mb-5 flex items-center gap-3 border-b border-dashed border-brand-sage/40 pb-4">
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-moss text-brand-yellow">
                    <Package
                      size={18}
                      className="text-brand-moss lg:w-5 lg:h-5"
                    />
                  </div>
                  <h2 className="font-serif text-2xl font-semibold text-brand-moss">
                    Basic Information
                  </h2>
                </div>

                <div className="space-y-4 lg:space-y-6">
                  {/* Name */}
                  <div>
                    <label className="ledger-label">
                      <span className="flex items-center gap-2">
                        <Tag size={14} className="lg:w-4 lg:h-4" />
                        Product Name *
                      </span>
                    </label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => {
                        setForm((f) => ({ ...f, name: e.target.value }));
                        setErrors({ ...errors, name: null });
                      }}
                      className={`input-field ${errors.name ? "field-invalid" : ""}`}
                      placeholder="e.g., Organic Ashwagandha Powder"
                    />
                    {errors.name && (
                      <p className="field-error flex items-center gap-1">
                        <AlertCircle size={12} />
                        {errors.name}
                      </p>
                    )}
                  </div>

                  {/* SKU */}
                  <div>
                    <label className="ledger-label">
                      <span className="flex items-center gap-2">
                        <Hash size={14} className="lg:w-4 lg:h-4" />
                        SKU Code
                      </span>
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={form.sku}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, sku: e.target.value }))
                        }
                        className="input-field flex-1 bg-brand-sand/60 font-mono font-bold tracking-wider"
                        placeholder="Auto-generated"
                        readOnly
                      />
                      <button
                        type="button"
                        onClick={() => generateSKU(true)}
                        className="btn-outline shrink-0 px-5"
                      >
                        Regenerate
                      </button>
                    </div>
                  </div>

                  {/* Category */}
                  <div>
                    <label className="ledger-label">
                      <span className="flex items-center gap-2">
                        <Layers size={14} className="lg:w-4 lg:h-4" />
                        Category *
                      </span>
                    </label>
                    <select
                      value={form.categoryId}
                      onChange={(e) => {
                        setForm((f) => ({ ...f, categoryId: e.target.value }));
                        setErrors({ ...errors, categoryId: null });
                      }}
                      className={`input-field ${errors.categoryId ? "field-invalid" : ""}`}
                    >
                      <option value="">Select Category</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                    {errors.categoryId && (
                      <p className="field-error flex items-center gap-1">
                        <AlertCircle size={12} />
                        {errors.categoryId}
                      </p>
                    )}
                  </div>

                  {/* Featured */}
                  <div className="flex min-h-11 items-center justify-between gap-3 rounded-2xl border border-dashed border-brand-sage/50 bg-brand-cream/70 p-4">
                    <div className="flex items-center gap-2 lg:gap-3">
                      <Star
                        size={18}
                        className="text-brand-yellow lg:w-5 lg:h-5"
                      />
                      <div>
                        <p className="font-serif text-lg font-semibold text-brand-moss">
                          Featured Product
                        </p>
                        <p className="text-xs lg:text-sm text-brand-earth/65">
                          Show on homepage
                        </p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.featured}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, featured: e.target.checked }))
                        }
                        className="sr-only peer"
                      />
                      <div className="h-8 w-14 bg-brand-sand peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-brand-sage/50 rounded-full peer peer-checked:after:translate-x-6 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-brand-sage/45 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-brand-moss"></div>
                    </label>
                  </div>

                  {/* Short Description */}
                  <div>
                    <label className="ledger-label">
                      <span className="flex items-center gap-2">
                        <FileText size={14} className="lg:w-4 lg:h-4" />
                        Short Description
                      </span>
                    </label>
                    <textarea
                      value={form.shortDescription}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          shortDescription: e.target.value,
                        }))
                      }
                      className="input-field"
                      rows={2}
                      placeholder="Brief product description for cards (max 150 chars)"
                      maxLength={150}
                    />
                    <div className="text-right text-xs text-brand-earth/65 mt-1">
                      {form.shortDescription.length}/150 characters
                    </div>
                  </div>

                  {/* Full Description */}
                  <div>
                    <label className="ledger-label">
                      <span className="flex items-center gap-2">
                        <FileText size={14} className="lg:w-4 lg:h-4" />
                        Full Description *
                      </span>
                    </label>
                    <textarea
                      value={form.description}
                      onChange={(e) => {
                        setForm((f) => ({ ...f, description: e.target.value }));
                        setErrors({ ...errors, description: null });
                      }}
                      className={`input-field ${errors.description ? "field-invalid" : ""}`}
                      rows={3}
                      placeholder="Detailed product description, benefits, usage..."
                    />
                    {errors.description && (
                      <p className="field-error flex items-center gap-1">
                        <AlertCircle size={12} />
                        {errors.description}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Pricing & Inventory Card */}
              <div className="ledger-section">
                <div className="mb-5 flex items-center gap-3 border-b border-dashed border-brand-sage/40 pb-4">
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-moss text-brand-yellow">
                    <IndianRupee
                      size={18}
                      className="text-brand-terracotta lg:w-5 lg:h-5"
                    />
                  </div>
                  <h2 className="font-serif text-2xl font-semibold text-brand-moss">
                    Pricing & Inventory
                  </h2>
                </div>

                <div className="space-y-4 lg:space-y-6">
                  {/* Price Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className="ledger-label">
                        Selling Price (₹) *
                      </label>
                      <div className="relative">
                        <IndianRupee
                          className="absolute left-3 lg:left-4 top-1/2 transform -translate-y-1/2 text-brand-earth/45"
                          size={18}
                        />
                        <input
                          type="number"
                          value={form.price}
                          onChange={(e) => {
                            setForm((f) => ({ ...f, price: e.target.value }));
                            setErrors({ ...errors, price: null });
                          }}
                          className={`w-full pl-10 lg:pl-12 pr-3 lg:pr-4 py-2.5 lg:py-3 text-sm lg:text-base border rounded-lg lg:rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-sage/60 ${
                            errors.price ? "border-red-300" : "border-brand-sage/45"
                          }`}
                          placeholder="299"
                          min="0"
                          step="0.01"
                        />
                      </div>
                      {errors.price && (
                        <p className="field-error flex items-center gap-1">
                          <AlertCircle size={12} />
                          {errors.price}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="ledger-label">
                        Stock Quantity *
                      </label>
                      <div className="relative">
                        <Box
                          className="absolute left-3 lg:left-4 top-1/2 transform -translate-y-1/2 text-brand-earth/45"
                          size={18}
                        />
                        <input
                          type="number"
                          value={form.stock}
                          onChange={(e) => {
                            setForm((f) => ({ ...f, stock: e.target.value }));
                            setErrors({ ...errors, stock: null });
                          }}
                          className={`w-full pl-10 lg:pl-12 pr-3 lg:pr-4 py-2.5 lg:py-3 text-sm lg:text-base border rounded-lg lg:rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-sage/60 ${
                            errors.stock ? "border-red-300" : "border-brand-sage/45"
                          }`}
                          placeholder="50"
                          min="0"
                        />
                      </div>
                      {errors.stock && (
                        <p className="field-error flex items-center gap-1">
                          <AlertCircle size={12} />
                          {errors.stock}
                        </p>
                      )}
                    </div>
                    <div className="sm:col-span-2 lg:col-span-1">
                      <label className="ledger-label">
                        Weight
                      </label>
                      <div className="flex">
                        <input
                          type="number"
                          value={form.weight}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, weight: e.target.value }))
                          }
                          className="flex-1 px-3 lg:px-4 py-2.5 lg:py-3 text-sm lg:text-base border border-brand-sage/45 rounded-l-lg lg:rounded-l-xl focus:outline-none focus:ring-2 focus:ring-brand-sage/60"
                          placeholder="100"
                          min="0"
                        />
                        <select
                          value={form.unit}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, unit: e.target.value }))
                          }
                          className="px-2 lg:px-4 py-2.5 lg:py-3 text-sm lg:text-base border border-l-0 border-brand-sage/45 rounded-r-lg lg:rounded-r-xl focus:outline-none focus:ring-2 focus:ring-brand-sage/60 bg-brand-sand/50"
                        >
                          <option value="g">g</option>
                          <option value="kg">kg</option>
                          <option value="ml">ml</option>
                          <option value="L">L</option>
                          <option value="pcs">pcs</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Sale Section */}
                  <div className="rounded-2xl border border-brand-yellow/60 bg-brand-yellow/10 p-4">
                    <div className="flex items-center justify-between mb-3 lg:mb-4">
                      <div className="flex items-center gap-2 lg:gap-3">
                        <TrendingDown
                          size={18}
                          className="text-brand-terracotta lg:w-5 lg:h-5"
                        />
                        <div>
                          <p className="text-sm lg:text-base font-semibold text-brand-moss">
                            Set Sale Price
                          </p>
                          <p className="text-xs lg:text-sm text-brand-earth/65">
                            Offer discounts to customers
                          </p>
                        </div>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          id="onSale"
                          checked={form.onSale}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, onSale: e.target.checked }))
                          }
                          className="sr-only peer"
                        />
                        <div className="h-8 w-14 bg-brand-sand peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-brand-sage/50 rounded-full peer peer-checked:after:translate-x-6 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-brand-sage/45 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-brand-moss"></div>
                      </label>
                    </div>

                    {form.onSale && (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 lg:gap-4 mt-3 lg:mt-4">
                        <div>
                          <label className="ledger-label">
                            Original Price (₹)
                          </label>
                          <div className="relative">
                            <IndianRupee
                              className="absolute left-3 lg:left-4 top-1/2 transform -translate-y-1/2 text-brand-earth/45"
                              size={18}
                            />
                            <input
                              type="number"
                              value={form.oldPrice}
                              onChange={(e) =>
                                setForm((f) => ({
                                  ...f,
                                  oldPrice: e.target.value,
                                }))
                              }
                              className="w-full pl-10 lg:pl-12 pr-3 lg:pr-4 py-2.5 lg:py-3 text-sm lg:text-base border border-brand-sage/45 rounded-lg lg:rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-sage/60"
                              placeholder="399"
                              min="0"
                              step="0.01"
                            />
                          </div>
                        </div>
                        <div className="rounded-2xl border border-dashed border-brand-sage/50 bg-white/70 p-4">
                          <p className="text-sm text-brand-earth/65 mb-1">Discount</p>
                          <p className="text-xl lg:text-2xl font-bold text-brand-moss">
                            {calculateDiscount()}% OFF
                          </p>
                          <p className="text-xs text-brand-earth/65 mt-1">
                            Customer saves ₹
                            {form.oldPrice && form.price
                              ? (
                                  parseFloat(form.oldPrice) -
                                  parseFloat(form.price)
                                ).toFixed(2)
                              : "0"}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Product Details Card */}
              <div className="ledger-section">
                <div className="mb-5 flex items-center gap-3 border-b border-dashed border-brand-sage/40 pb-4">
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-moss text-brand-yellow">
                    <Shield
                      size={18}
                      className="text-brand-terracotta lg:w-5 lg:h-5"
                    />
                  </div>
                  <h2 className="font-serif text-2xl font-semibold text-brand-moss">
                    Product Details
                  </h2>
                </div>

                <div className="space-y-4 lg:space-y-6">
                  <div>
                    <label className="ledger-label">
                      Key Ingredients
                    </label>
                    <textarea
                      value={form.ingredients}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, ingredients: e.target.value }))
                      }
                      className="input-field"
                      rows={2}
                      placeholder="List key ingredients (comma separated)"
                    />
                  </div>
                  <div>
                    <label className="ledger-label">
                      Health Benefits
                    </label>
                    <textarea
                      value={form.benefits}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, benefits: e.target.value }))
                      }
                      className="input-field"
                      rows={2}
                      placeholder="List key health benefits"
                    />
                  </div>
                  <div>
                    <label className="ledger-label">
                      Usage Instructions
                    </label>
                    <textarea
                      value={form.usage}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, usage: e.target.value }))
                      }
                      className="input-field"
                      rows={2}
                      placeholder="How to use this product"
                    />
                  </div>
                </div>
              </div>
            </form>
          </div>

          {/* Right Column - Image Upload & Actions */}
          <div className="space-y-4 lg:space-y-8">
            {/* Image Upload Card */}
            <div className="ledger-section">
              <div className="mb-5 flex items-center gap-3 border-b border-dashed border-brand-sage/40 pb-4">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-moss text-brand-yellow">
                  <Camera size={18} className="text-brand-moss lg:w-5 lg:h-5" />
                </div>
                <h2 className="font-serif text-2xl font-semibold text-brand-moss">
                  Product Images
                </h2>
              </div>

              <div className="space-y-4 lg:space-y-6">
                {/* Main Image */}
                <div>
                  <label className="ledger-label">
                    Main Image *
                  </label>
                  <div className="space-y-2 lg:space-y-4">
                    <div
                      className={`packet-stage flex h-52 w-full flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed transition-all lg:h-60 ${
                        errors.image ? "border-red-400" : uploading ? "border-brand-moss" : "border-brand-sage/60"
                      }`}
                    >
                      {imagePreview ? (
                        <div className="relative w-full h-full">
                          <img
                            src={imagePreview}
                            alt="Preview"
                            className="h-full w-full object-contain p-3"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setImagePreview(null);
                              setSelectedImage(null);
                              setForm((f) => ({ ...f, imageUrl: "" }));
                            }}
                            className="absolute right-2 top-2 grid h-11 w-11 place-items-center rounded-full bg-red-700 text-white shadow-lg transition-colors hover:bg-red-800" aria-label="Remove main image"
                          >
                            <X size={12} className="lg:w-4 lg:h-4" />
                          </button>
                        </div>
                      ) : (
                        <>
                          {uploading ? (
                            <Loader2 className="w-6 h-6 lg:w-8 lg:h-8 text-brand-olive animate-spin mb-2" />
                          ) : (
                            <Image
                              size={32}
                              className="text-brand-earth/45 lg:w-10 lg:h-10 mb-2"
                            />
                          )}
                          <p className="hand-note mb-3 px-2 text-center text-[17px]">
                            {uploading ? "Uploading the packet photo…" : "The packet, front and centre"}
                          </p>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            className="hidden"
                            id="main-image-upload"
                            disabled={uploading}
                          />
                          <label
                            htmlFor="main-image-upload"
                            className={`btn-outline cursor-pointer px-5 ${uploading ? "pointer-events-none opacity-50" : ""}`}
                          >
                            Choose File
                          </label>
                        </>
                      )}
                    </div>
                    {errors.image && (
                      <p className="field-error flex items-center gap-1">
                        <AlertCircle size={12} />
                        {errors.image}
                      </p>
                    )}
                  </div>
                </div>

                {/* Additional Images */}
                <div>
                  <label className="ledger-label">
                    Additional Images (Optional)
                  </label>
                  <div className="grid grid-cols-2 gap-2 lg:gap-3">
                    {additionalImages.map((img, index) => (
                      <div key={index} className="packet-stage relative overflow-hidden rounded-xl">
                        <img
                          src={img.url}
                          alt={`Preview ${index + 1}`}
                          className="h-24 w-full object-contain p-1.5 lg:h-28"
                        />
                        <button
                          type="button"
                          onClick={() => removeAdditionalImage(index)}
                          className="absolute right-1 top-1 grid h-9 w-9 place-items-center rounded-full bg-red-700 text-white shadow transition-colors hover:bg-red-800" aria-label="Remove image"
                        >
                          <X size={10} className="lg:w-3 lg:h-3" />
                        </button>
                      </div>
                    ))}
                    {additionalImages.length < 4 && (
                      <label className="flex h-24 w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-brand-sage/60 bg-brand-cream/60 transition-colors hover:bg-brand-sand/70 lg:h-28">
                        <Upload
                          size={16}
                          className="text-brand-earth/45 lg:w-5 lg:h-5 mb-1"
                        />
                        <span className="text-sm font-bold text-brand-moss">Add more</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleAdditionalImage}
                          className="hidden"
                          id="additional-images"
                          multiple
                        />
                      </label>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-brand-earth/60">
                    Upload up to 4 additional images (optional)
                  </p>
                </div>
              </div>
            </div>

            {/* Actions Card */}
            <div className="ledger-section sticky bottom-24 z-30 lg:static">
              <h3 className="mb-4 font-serif text-xl font-semibold text-brand-moss">
                Actions
              </h3>
              <div className="space-y-3 lg:space-y-4">
                <button
                  type="submit"
                  onClick={handleSubmit}
                  disabled={loading || uploading}
                  className="btn-accent w-full text-base"
                >
                  {loading ? (
                    <>
                      <Loader2
                        size={16}
                        className="lg:w-5 lg:h-5 animate-spin"
                      />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={16} className="lg:w-5 lg:h-5" />
                      {isEditing ? "Update Product" : "Create Product"}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => navigate("/admin/products")}
                  className="btn-outline w-full"
                >
                  Cancel
                </button>
              </div>

              {/* Form Status */}
              <div className="mt-5 border-t border-dashed border-brand-sage/40 pt-5">
                <h4 className="label-caption mb-3">
                  Form Status
                </h4>
                <div className="space-y-1.5 lg:space-y-2">
                  <div className="flex min-h-9 items-center justify-between">
                    <span className="text-[15px] text-brand-earth/70">
                      Basic Info
                    </span>
                    <CheckCircle
                      size={14}
                      className={
                        form.name && form.categoryId
                          ? "text-brand-olive"
                          : "text-brand-sage/70"
                      }
                    />
                  </div>
                  <div className="flex min-h-9 items-center justify-between">
                    <span className="text-[15px] text-brand-earth/70">
                      Pricing
                    </span>
                    <CheckCircle
                      size={14}
                      className={
                        form.price && form.stock
                          ? "text-brand-olive"
                          : "text-brand-sage/70"
                      }
                    />
                  </div>
                  <div className="flex min-h-9 items-center justify-between">
                    <span className="text-[15px] text-brand-earth/70">
                      Main Image
                    </span>
                    <CheckCircle
                      size={14}
                      className={
                        form.imageUrl ? "text-brand-olive" : "text-brand-sage/70"
                      }
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Preview Card */}
            <div className="ledger-section">
              <h3 className="mb-3 font-serif text-xl font-semibold text-brand-moss">
                Quick Preview
              </h3>
              <div className="label-receipt px-4 pb-4 pt-6">
                <div className="packet-stage mb-3 aspect-[4/3] overflow-hidden rounded-xl">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="h-full w-full object-contain p-2"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Image
                        size={24}
                        className="text-brand-earth/45 lg:w-10 lg:h-10"
                      />
                    </div>
                  )}
                </div>
                <h4 className="line-clamp-1 font-serif text-lg font-semibold text-brand-moss">
                  {form.name || "Product Name"}
                </h4>
                <div className="flex items-center gap-2 mt-1 lg:mt-2">
                  <span className="ledger-num text-xl">
                    {form.price ? `₹${form.price}` : "₹ —"}
                  </span>
                  {form.onSale && form.oldPrice && (
                    <>
                      <span className="text-xs lg:text-sm text-brand-earth/45 line-through">
                        ₹{form.oldPrice}
                      </span>
                      <span className="status-pill status-terracotta">
                        {calculateDiscount()}% OFF
                      </span>
                    </>
                  )}
                </div>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-brand-earth/65">
                  {form.shortDescription ||
                    "Product description will appear here..."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminProductFormPage;
