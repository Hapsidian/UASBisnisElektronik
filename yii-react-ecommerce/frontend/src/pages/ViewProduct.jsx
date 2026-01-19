import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    ShoppingCart, Heart, Truck, Headset, CheckCircle, Star,
    Package, ArrowLeft, Loader2, RefreshCw, Shield, Clock,
    Zap, Battery, Camera, Cpu, HardDrive, Monitor,
    Share2, Minus, Plus, ChevronLeft, ChevronRight, Tags, X, Scale
} from 'lucide-react';

import Navbar, { HEADER_HEIGHT_PADDING } from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { cartService } from '../services/CartService';

const API_BASE_URL = 'http://localhost:8080';
const PRIMARY_COLOR = 'indigo';

const apiService = {
    getProductDetail: async (id) => {
        try {
            const response = await fetch(`${API_BASE_URL}/product/${id}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        } catch (error) {
            console.error('Error fetching product detail:', error);
            return { success: false, error: 'Network or server error' };
        }
    }
};

const formatPriceToIDR = (price) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(price);
};

const formatWeight = (weight) => {
    const numWeight = typeof weight === 'string' ? Number(weight) : weight;
    if (numWeight >= 1000) {
        return (numWeight / 1000).toFixed(2) + ' kg';
    } else {
        return numWeight + ' g';
    }
};

const CartNotification = ({ message, isVisible, onClose }) => {
    useEffect(() => {
        if (isVisible) {
            const timer = setTimeout(() => {
                onClose();
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [isVisible, onClose]);

    if (!isVisible) return null;

    const isError = message.includes("Please log in") || message.includes("Failed to");
    const bgColorClass = isError ? "bg-red-600 shadow-red-400/50 border-red-300" : "bg-green-600 shadow-green-400/50 border-green-300";
    const IconComponent = isError ? Shield : CheckCircle;

    return (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 transition-all duration-300 ease-in-out">
            <div className={`flex items-center text-white text-sm font-bold px-6 py-3 rounded-full shadow-2xl space-x-3 border ${bgColorClass}`}>
                <IconComponent className="w-5 h-5 flex-shrink-0" />
                <span className="whitespace-nowrap">{message}</span>
                <button onClick={onClose} className="ml-2 text-white/80 hover:text-white font-extrabold transition-colors">
                    &times;
                </button>
            </div>
        </div>
    );
};

export default function ViewProduct() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [selectedImage, setSelectedImage] = useState(0);
    const [isLiked, setIsLiked] = useState(false);
    const [notification, setNotification] = useState({ isVisible: false, message: '' });

    const closeNotification = useCallback(() => {
        setNotification({ isVisible: false, message: '' });
    }, []);

    useEffect(() => {
        const loadProductDetail = async () => {
            try {
                setLoading(true);
                setError('');
                
                const response = await apiService.getProductDetail(id);
                
                if (response.success && response.product) {
                    setProduct(response.product);
                } else {
                    setError(response.error || 'Product not found');
                    setProduct(null);
                }
            } catch (error) {
                console.error('Error loading product detail:', error);
                setError('Error connecting to server. Please try again.');
                setProduct(null);
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            loadProductDetail();
        }
    }, [id]);

    const handleAddToCart = useCallback(async () => {
        if (!isAuthenticated) {
            setNotification({
                isVisible: true,
                message: "Please log in first to add items to your cart."
            });
            setTimeout(() => navigate('/login'), 1000);
            return;
        }

        if (!product) return;
        
        try {
            const token = localStorage.getItem('authToken');
            const productId = product.id;
            const itemUnit = product.unit || 'Unit';

            const response = await cartService.addToCart(productId, quantity, token);
            
            if (response.success) {
                setNotification({
                    isVisible: true,
                    message: response.message || `${quantity} ${itemUnit} ${product.name} successfully added to cart!`
                });
                
                window.dispatchEvent(new Event('cartUpdated'));
            } else {
                setNotification({
                    isVisible: true,
                    message: response.message || 'Failed to add item to cart.'
                });
            }
            
        } catch (err) {
            console.error('Error adding to cart:', err);
            setNotification({
                isVisible: true,
                message: 'Network or server error. Failed to add item to cart.'
            });
        }
    }, [isAuthenticated, product, quantity, navigate]);

    const handleBuyNow = useCallback(async () => {
        if (!isAuthenticated) {
            setNotification({
                isVisible: true,
                message: "Please log in first to proceed to checkout."
            });
            setTimeout(() => navigate('/login'), 1000);
            return;
        }

        await handleAddToCart();
        navigate('/cart');
    }, [isAuthenticated, handleAddToCart, navigate]);

    const handleShare = () => {
        if (product) {
            navigator.clipboard.writeText(window.location.href);
            setNotification({
                isVisible: true,
                message: `Product link copied to clipboard!`
            });
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 font-sans">
                <Navbar />
                <div className={HEADER_HEIGHT_PADDING} />
                <main className="w-full">
                    <div className="flex flex-col justify-center items-center h-96 bg-white">
                        <Loader2 className="w-12 h-12 animate-spin text-indigo-600 mb-4" />
                        <p className="text-xl font-bold text-indigo-600">Loading Product Details...</p>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    if (!product) {
        return (
            <div className="min-h-screen bg-gray-50 font-sans">
                <Navbar />
                <div className={HEADER_HEIGHT_PADDING} />
                <main className="w-full px-4 sm:px-6 lg:px-8 py-20">
                    <div className="max-w-3xl mx-auto text-center p-10 bg-white rounded-3xl shadow-xl border border-gray-100">
                        <Package className="w-16 h-16 text-red-500 mx-auto mb-4" />
                        <h3 className="text-3xl font-extrabold text-gray-900 mb-3">Product Not Found!</h3>
                        <p className="text-gray-600 mb-6">We could not locate the product with ID: {id}</p>
                        {error && <p className="text-red-500 text-sm mb-6 font-medium border border-red-200 p-3 rounded-xl bg-red-50">{error}</p>}
                        <button 
                            onClick={() => navigate('/shop')} 
                            className={`inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-xl shadow-sm text-white bg-${PRIMARY_COLOR}-600 hover:bg-${PRIMARY_COLOR}-700 transition-colors`}
                        >
                            <ArrowLeft className="w-4 h-4 mr-2" /> Continue Shopping
                        </button>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    const productImages = product.images || [product.image || `https://via.placeholder.com/1000/1000?text=No+Image`];
    
    const discountedPrice = product.price;
    const discountRate = 0.15;
    const originalPrice = Math.round(discountedPrice / (1 - discountRate));

    const defaultFeatures = [
        { icon: Truck, text: 'Fast & Free Shipping' },
        { icon: RefreshCw, text: '30-Day Easy Returns' },
        { icon: Shield, text: '2 Year Official Warranty' },
        { icon: Headset, text: '24/7 Priority Support' }
    ];

    const featuresList = product.features && product.features.length > 0
        ? product.features
        : defaultFeatures;

    const productDetails = product.details && product.details.length > 0 
        ? product.details 
        : [
            { icon: Cpu, label: 'Processor', value: 'Information not available' },
            { icon: Zap, label: 'RAM', value: 'Information not available' },
            { icon: HardDrive, label: 'Storage', value: 'Information not available' },
            { icon: Monitor, label: 'Display', value: 'Information not available' },
            ...(product.weight ? [
                { icon: Scale, label: 'Weight', value: formatWeight(product.weight) }
            ] : [])
        ];

    return (
        <div className="min-h-screen bg-gray-50 font-sans">
            <Navbar />
            
            <CartNotification 
                message={notification.message}
                isVisible={notification.isVisible}
                onClose={closeNotification}
            />

            <div className={HEADER_HEIGHT_PADDING} aria-hidden="true" />

            <main className="w-full">
                <div className="border-b border-gray-100 bg-white shadow-sm">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                        <button onClick={() => navigate(-1)} className={`text-gray-600 hover:text-${PRIMARY_COLOR}-600 flex items-center font-medium transition-colors`}>
                            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Shopping
                        </button>
                    </div>
                </div>

                {error && (
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
                        <div className="p-4 bg-yellow-50 border border-yellow-200 text-yellow-700 rounded-xl flex justify-between items-center">
                            <span className="font-medium">⚠️ {error}</span>
                            <button
                                onClick={() => setError('')}
                                className="text-yellow-700 hover:text-yellow-900 font-bold ml-4"
                            >
                                ✕
                            </button>
                        </div>
                    </div>
                )}

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-12 bg-white p-6 md:p-10 rounded-3xl shadow-2xl shadow-gray-200/50">
                        
                        <div className="space-y-6">
                            <div className="relative bg-gray-100 rounded-2xl overflow-hidden aspect-square flex items-center justify-center border border-gray-200">
                                <img
                                    src={productImages[selectedImage]}
                                    alt={product.name}
                                    className="w-full h-full object-cover transition-transform duration-500 ease-in-out hover:scale-[1.03]"
                                />
                                
                                {productImages.length > 1 && (
                                    <>
                                        <button
                                            onClick={() => setSelectedImage((prev) => prev > 0 ? prev - 1 : productImages.length - 1)}
                                            className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/70 hover:bg-white p-3 rounded-full shadow-xl transition-all hover:scale-110 backdrop-blur-sm"
                                        >
                                            <ChevronLeft className="w-5 h-5 text-gray-700" />
                                        </button>
                                        <button
                                            onClick={() => setSelectedImage((prev) => prev < productImages.length - 1 ? prev + 1 : 0)}
                                            className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/70 hover:bg-white p-3 rounded-full shadow-xl transition-all hover:scale-110 backdrop-blur-sm"
                                        >
                                            <ChevronRight className="w-5 h-5 text-gray-700" />
                                        </button>
                                    </>
                                )}
                                
                                <div className="absolute top-4 left-4 bg-rose-600 text-white px-4 py-2 rounded-xl font-extrabold text-sm shadow-lg tracking-wider">
                                    SAVE 15%
                                </div>
                            </div>

                            {productImages.length > 1 && (
                                <div className="grid grid-cols-4 gap-4">
                                    {productImages.map((image, index) => (
                                        <button
                                            key={index}
                                            onClick={() => setSelectedImage(index)}
                                            className={`relative bg-gray-50 rounded-xl overflow-hidden border-2 aspect-square transition-all duration-300 ${
                                                selectedImage === index 
                                                    ? `border-${PRIMARY_COLOR}-500 shadow-lg shadow-${PRIMARY_COLOR}-100` 
                                                    : 'border-gray-200 hover:border-gray-400'
                                            }`}
                                        >
                                            <img
                                                src={image}
                                                alt={`${product.name} view ${index + 1}`}
                                                className="w-full h-full object-cover opacity-90 hover:opacity-100 transition-opacity"
                                            />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="flex flex-col">
                            <div className="flex justify-between items-start mb-4">
                                <p className={`text-sm font-extrabold text-${PRIMARY_COLOR}-600 uppercase tracking-widest bg-${PRIMARY_COLOR}-50 px-3 py-1 rounded-full`}>
                                    {product.category_name || 'PRODUCT'}
                                </p>
                                <div className="flex space-x-3">
                                    <button
                                        onClick={handleShare}
                                        className="p-3 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors shadow-sm hover:shadow-md"
                                        aria-label="Share Product"
                                    >
                                        <Share2 className="w-5 h-5 text-gray-600" />
                                    </button>
                                </div>
                            </div>

                            <h1 className="text-3xl lg:text-4xl font-extrabold text-gray-900 mb-4 leading-snug"> 
                                {product.name}
                            </h1>
                            
                            <div className="flex flex-wrap items-center space-x-4 mb-6 pb-6 border-b border-gray-200">
                                <div className="flex items-center text-amber-400">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} className={`w-5 h-5 ${i < Math.round(product.rating || 0) ? 'fill-amber-400' : 'text-gray-300'}`} />
                                    ))}
                                </div>
                                <span className="text-lg font-bold text-gray-900">{product.rating || 0}</span>
                                <span className="text-base text-gray-500">({product.reviews || 0} Reviews)</span>
                                <div className="w-1 h-1 bg-gray-300 rounded-full hidden sm:block"></div>
                                <span className="text-base text-green-600 font-semibold flex items-center mt-2 sm:mt-0">
                                    <CheckCircle className="w-4 h-4 mr-1" />
                                    In Stock ({product.stock || 0})
                                </span>
                                
                                {product.weight && (
                                    <>
                                        <div className="w-1 h-1 bg-gray-300 rounded-full hidden sm:block"></div>
                                        <span className="text-base text-gray-600 font-semibold flex items-center mt-2 sm:mt-0">
                                            <Scale className="w-4 h-4 mr-1" />
                                            {formatWeight(product.weight)}
                                        </span>
                                    </>
                                )}
                            </div>

                            <div className="mb-8">
                                <p className="text-lg text-gray-500 line-through font-medium mb-1"> 
                                    {formatPriceToIDR(originalPrice)}
                                </p>
                                <p className="text-4xl font-extrabold text-rose-600 mb-2 leading-none"> 
                                    {formatPriceToIDR(discountedPrice)}
                                </p>
                                <p className="text-gray-600 text-sm">Price includes VAT and service fees</p>
                            </div>

                            <div className="mb-8">
                                <h3 className="text-lg font-bold text-gray-900 mb-3">Quantity</h3>
                                <div className="flex items-center space-x-6">
                                    <div className="flex items-center border border-gray-300 rounded-full bg-white shadow-inner">
                                        <button 
                                            className="p-3 text-gray-600 hover:bg-gray-50 rounded-full disabled:opacity-30 transition-colors"
                                            onClick={() => setQuantity(q => Math.max(1, q - 1))}
                                            disabled={quantity <= 1}
                                            aria-label="Decrease quantity"
                                        >
                                            <Minus className="w-4 h-4" />
                                        </button>
                                        <input
                                            type="number"
                                            value={quantity}
                                            onChange={(e) => setQuantity(Math.max(1, Math.min(product.stock || 1, parseInt(e.target.value) || 1)))}
                                            className="w-12 text-center border-x-0 py-3 font-extrabold text-gray-900 focus:outline-none bg-transparent appearance-none"
                                            min="1"
                                            max={product.stock || 1}
                                        />
                                        <button 
                                            className="p-3 text-gray-600 hover:bg-gray-50 rounded-full disabled:opacity-30 transition-colors"
                                            onClick={() => setQuantity(q => Math.min(product.stock || 1, q + 1))}
                                            disabled={quantity >= (product.stock || 1)}
                                            aria-label="Increase quantity"
                                        >
                                            <Plus className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <span className="text-base text-gray-600 font-semibold">
                                        {product.unit || 'Unit'}
                                    </span>
                                </div>
                            </div>

                            <div className="flex space-x-4 mb-8">
                                <button
                                    onClick={handleAddToCart}
                                    className={`flex-1 flex items-center justify-center bg-white border-2 border-${PRIMARY_COLOR}-600 text-${PRIMARY_COLOR}-600 hover:bg-${PRIMARY_COLOR}-50 font-bold py-4 rounded-xl transition-all shadow-md hover:shadow-lg`}
                                >
                                    <ShoppingCart className="w-5 h-5 mr-3" /> Add to Cart
                                </button>
                                <button
                                    onClick={handleBuyNow}
                                    className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-extrabold py-4 rounded-xl transition-all shadow-xl shadow-rose-300/60 hover:shadow-2xl hover:shadow-rose-400/60"
                                >
                                    Buy Now
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <hr className="max-w-7xl mx-auto border-gray-100" />
                
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 pt-8">
                    <div className="p-8 bg-white rounded-3xl border border-gray-200 shadow-xl">
                        <h2 className={`text-3xl font-extrabold text-gray-900 mb-6 border-b-4 border-${PRIMARY_COLOR}-100 pb-3`}>Product Overview</h2>
                        <p className="text-gray-700 leading-relaxed text-lg whitespace-pre-wrap">
                            {product.description || "No description available for this product."}
                        </p>
                    </div>
                </div>
                
                <hr className="max-w-7xl mx-auto border-gray-100" />
                
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 pt-8">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        
                        <div className="lg:col-span-1 p-6 bg-white rounded-2xl border border-gray-100 shadow-lg">
                            <h2 className={`text-2xl font-bold text-gray-900 mb-6 flex items-center text-${PRIMARY_COLOR}-600`}>
                                <Shield className="w-6 h-6 mr-2" /> Our Promise
                            </h2>
                            <div className="space-y-4">
                                {featuresList.map((feature, index) => (
                                    <div key={index} className="flex items-center space-x-3 p-3 rounded-xl bg-gray-50 border border-gray-100">
                                        <feature.icon className={`w-5 h-5 text-${PRIMARY_COLOR}-500 flex-shrink-0`} />
                                        <div className="text-sm text-gray-700 font-medium">{feature.text}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="lg:col-span-2 p-6 bg-white rounded-2xl border border-gray-100 shadow-lg">
                            <h2 className="text-3xl font-extrabold text-gray-900 mb-6 border-b border-gray-200 pb-3">Technical Specifications</h2>
                            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
                                {productDetails.map((detail, index) => (
                                    <div key={index} className="flex flex-col space-y-1">
                                        <div className={`flex items-center text-sm font-semibold text-gray-500`}>
                                            <detail.icon className={`w-4 h-4 mr-2 text-${PRIMARY_COLOR}-600`} />
                                            <dt>{detail.label}</dt>
                                        </div>
                                        <dd className="ml-0 text-base text-gray-800 font-bold">{detail.value}</dd>
                                    </div>
                                ))}
                            </dl>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}