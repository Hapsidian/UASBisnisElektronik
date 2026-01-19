import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ShoppingCart, Heart, RefreshCw, Truck, Headset, CheckCircle, Star, Mail, ArrowRight, ChevronLeft, ChevronRight,
    Loader2, Sparkles, Clock, TrendingUp, Eye, Shield, Award, Zap, Gift, Crown, Gem, Coins, Tag, ShoppingBag,
    CreditCard, Package, Users, ThumbsUp, BadgeCheck, Clock4, MapPin, Phone, MessageCircle, Minus, Plus
} from 'lucide-react';

// Asumsi path ke komponen ini sudah benar
import Navbar, { HEADER_HEIGHT_PADDING } from '../components/Navbar';
import Footer from '../components/Footer';

// >>> START: IMPORT DITAMBAHKAN (AUTH, SERVICE, GAMBAR LOKAL) <<<
import { useAuth } from '../context/AuthContext'; // Import status autentikasi
import { cartService } from '../services/CartService'; // Asumsi path ini benar

// ⭐ IMPORT GAMBAR LOKAL UNTUK HERO & FEATURED CARDS ⭐
// Gantilah path berikut agar sesuai dengan struktur folder Anda!
import HeroIpadImage from '../assets/Ipad.png';
import MacbookAirImage from '../assets/Smarthome.png';
import SamsungS24Image from '../assets/Iphone.png';
// >>> END: IMPORT DITAMBAHKAN <<<

// =========================================================
// UTILITIES (DIPERLUKAN UNTUK FUNGSI CART)
// =========================================================

// API Base URL (Dibutuhkan untuk membuat URL gambar lengkap dari backend)
const API_BASE_URL = 'http://localhost:8080';
const PLACEHOLDER_URL = `https://placehold.co/100x100?text=NO+IMG`; // Placeholder yang aman


const formatPriceToIDR = (price) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(price);
};

// =========================================================
// KOMPONEN BARU: NOTIFIKASI CART
// =========================================================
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


// =========================================================
// DUMMY CONFIGURATION & API SERVICE
// =========================================================
// ⭐ Gunakan gambar yang diimport lokal!
const DUMMY_HERO_IMAGE = HeroIpadImage; // <-- MENGGUNAKAN IMPORT LOKAL
const DUMMY_SIDE_IMAGE_1 = MacbookAirImage; // <-- MENGGUNAKAN IMPORT LOKAL
const DUMMY_SIDE_IMAGE_2 = SamsungS24Image; // <-- MENGGUNAKAN IMPORT LOKAL

const apiService = {
    getProducts: async () => {
        try {
            await new Promise(resolve => setTimeout(resolve, 500));
            const response = await fetch(`${API_BASE_URL}/product/list`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        } catch (error) {
            console.error('Error fetching products:', error);
            return { success: false, products: [], error: 'Network or server error' };
        }
    },
    getCategories: async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/product/categories`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        } catch (error) {
            console.error('Error fetching categories:', error);
            return { success: false, categories: [], error: 'Network or server error' };
        }
    }
};

const softColorPalette = [
    { primary: 'text-indigo-600', bgLight: 'bg-indigo-100', bgHover: 'bg-indigo-200' },
    { primary: 'text-rose-600', bgLight: 'bg-rose-100', bgHover: 'bg-rose-200' },
    { primary: 'text-amber-600', bgLight: 'bg-amber-100', bgHover: 'bg-amber-200' },
    { primary: 'text-cyan-600', bgLight: 'bg-cyan-100', bgHover: 'bg-cyan-200' },
    { primary: 'text-teal-600', bgLight: 'bg-teal-100', bgHover: 'bg-teal-200' },
    { primary: 'text-fuchsia-600', bgLight: 'bg-fuchsia-100', bgHover: 'bg-fuchsia-200' },
];

const keyFeatures = [
    { icon: Zap, title: 'Flash Sale', iconColor: 'text-rose-600', colorIndex: 1 },
    { icon: Tag, title: 'Voucher Extra', iconColor: 'text-amber-600', colorIndex: 2 },
    { icon: Truck, title: 'Gratis Ongkir', iconColor: 'text-teal-600', colorIndex: 4 },
    { icon: Gift, title: 'Hadiah Kejutan', iconColor: 'text-indigo-600', colorIndex: 0 },
    
    { icon: Shield, title: 'Secure Payment', iconColor: 'text-cyan-600', colorIndex: 3 },
    { icon: CreditCard, title: 'Cicilan 0%', iconColor: 'text-fuchsia-600', colorIndex: 5 },
    { icon: RefreshCw, title: 'Easy Return', iconColor: 'text-blue-600', colorIndex: 0 },
    { icon: Crown, title: 'VIP Reward', iconColor: 'text-lime-600', colorIndex: 4 },

    { icon: Award, title: 'Original Product', iconColor: 'text-red-600', colorIndex: 1 },
    { icon: Clock4, title: 'Express Delivery', iconColor: 'text-yellow-600', colorIndex: 2 },
    { icon: Headset, title: 'Support 24/7', iconColor: 'text-violet-600', colorIndex: 3 },
    { icon: ThumbsUp, title: 'Best Deal', iconColor: 'text-emerald-600', colorIndex: 5 },
];


const CountdownTimer = ({ targetDate }) => {
    const calculateTimeLeft = () => {
        const difference = +new Date(targetDate) - +new Date();
        let timeLeft = {};

        if (difference > 0) {
            timeLeft = {
                hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                minutes: Math.floor((difference / 1000 / 60) % 60),
                seconds: Math.floor((difference / 1000) % 60),
            };
        }
        return timeLeft;
    };

    const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

    useEffect(() => {
        const timer = setTimeout(() => {
            setTimeLeft(calculateTimeLeft());
        }, 1000);

        return () => clearTimeout(timer);
    });

    const pad = (num) => num < 10 ? `0${num}` : num;

    const timerComponents = [];
    Object.keys(timeLeft).forEach((interval) => {
        if (!timeLeft[interval] && interval !== 'seconds') {
            return;
        }
        timerComponents.push(
            <div key={interval} className="text-center w-16">
                <div className="text-4xl font-black mb-1 text-white">{pad(timeLeft[interval] || 0)}</div>
                <div className="text-indigo-100 text-sm uppercase">{interval}</div>
            </div>
        );
    });

    return (
        <div className="flex space-x-4">
            {timerComponents.length === 3 ? timerComponents : <span className="text-xl font-bold text-white">Sale Ended!</span>}
        </div>
    );
};


const PromoCard = ({ title, subtitle, discount, color, icon: Icon }) => (
    <div className={`bg-gradient-to-br ${color} p-8 rounded-3xl text-white shadow-2xl hover:shadow-indigo-300/50 transition-all duration-500 hover:scale-105 group overflow-hidden relative h-48 flex flex-col justify-between`}>
        <div className="absolute top-4 right-4 opacity-20 group-hover:opacity-30 transition-opacity">
            <Icon className="w-16 h-16" />
        </div>
        <div>
            <h3 className="text-2xl font-black mb-2">{title}</h3>
            <p className="text-white/80 text-sm">{subtitle}</p>
        </div>
        <div className="flex justify-between items-end">
            <span className="text-4xl font-black">{discount}</span>
            <button className="bg-white text-neutral-900 font-bold py-2 px-4 rounded-2xl text-sm hover:bg-gray-100 transition-colors">
                Shop Now
            </button>
        </div>
    </div>
);

const StatsCard = ({ number, label, icon: Icon, colorIndex }) => {
    const { primary, bgLight, bgHover } = softColorPalette[colorIndex % softColorPalette.length];
    return (
        <div className="bg-white rounded-3xl p-8 shadow-xl hover:shadow-indigo-200/50 transition-all duration-500 hover:scale-105 border border-gray-100 text-center group">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:${bgHover} transition-colors ${bgLight}`}>
                <Icon className={`w-8 h-8 ${primary}`} />
            </div>
            <div className={`text-3xl font-black ${primary} mb-2`}>{number}</div>
            <div className="text-gray-600 font-medium">{label}</div>
        </div>
    );
};

const FeatureHighlight = ({ title, description, icon: Icon, colorIndex }) => {
    const { primary, bgLight, bgHover } = softColorPalette[colorIndex % softColorPalette.length];
    return (
        <div className="bg-white rounded-3xl p-6 shadow-xl hover:shadow-indigo-200/50 transition-all duration-500 border border-gray-100 group">
            <div className="flex items-start space-x-4">
                <div className={`p-3 rounded-2xl group-hover:${bgHover} transition-colors ${bgLight}`}>
                    <Icon className={`w-6 h-6 ${primary}`} />
                </div>
                <div>
                    <h4 className="font-black text-gray-900 mb-2">{title}</h4>
                    <p className="text-gray-600 text-sm leading-relaxed">{description}</p>
                </div>
            </div>
        </div>
    );
};

const MinimalFeatureCard = ({ title, icon: Icon, iconColor, colorIndex }) => {
    const { bgLight } = softColorPalette[colorIndex % softColorPalette.length];

    return (
        <div className="bg-white p-4 rounded-2xl shadow-md border border-gray-100 transition-all duration-300 hover:shadow-indigo-200/50 hover:bg-gray-50 group text-center cursor-pointer">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-2 group-hover:shadow-lg transition-shadow ${bgLight}`}>
                <Icon className={`w-5 h-5 ${iconColor}`} />
            </div>
            <h4 className="text-xs font-bold text-gray-800 line-clamp-1">{title}</h4>
        </div>
    );
};

const MiniPromoBanner = ({ title, subtitle, cta, bgClass }) => (
    <div className={`bg-gradient-to-br ${bgClass} rounded-3xl p-6 shadow-xl hover:shadow-indigo-300/50 transition-all duration-500 group cursor-pointer text-white`}>
        <div className="flex justify-between items-center">
            <div>
                <h4 className="font-black text-white text-lg mb-1">{title}</h4>
                <p className="text-white/80 text-sm">{subtitle}</p>
            </div>
            <button className="bg-white text-neutral-900 font-bold py-2 px-4 rounded-2xl text-sm hover:bg-gray-100 transition-colors group-hover:scale-105">
                {cta}
            </button>
        </div>
        
    </div>
);

const ProductCard = ({ product, showNewBadge = false, onProductClick, onAddToCart }) => {
    const idrPrice = formatPriceToIDR(product.price);
    const oldIdrPrice = formatPriceToIDR(product.price * (1.2 + Math.random() * 0.2));
    const isNewProduct = showNewBadge && product.created_at &&
        (new Date() - new Date(product.created_at)) < (7 * 24 * 60 * 60 * 1000);
    const hasDiscount = product.price % 3 !== 0;

    // ⭐ LOGIKA AMAN UNTUK GAMBAR DARI BACKEND
    const productImageUrl = (product.image && product.image.startsWith('/'))
        ? `${API_BASE_URL}${product.image}`
        : 'https://via.placeholder.com/256?text=No+Image'; // Gunakan placeholder jika path null/kosong

    return (
        <div 
            className="bg-white p-4 rounded-3xl transition-all duration-500 shadow-xl hover:shadow-indigo-200/50 hover:scale-105 border border-gray-100 relative overflow-hidden group cursor-pointer"
            onClick={() => onProductClick(product.id)}
        >
            {/* Badges ... (tetap sama) */}
            {isNewProduct && (
                <div className="absolute top-4 left-4 z-20">
                    <span className="bg-teal-500 text-white text-xs font-bold px-3 py-2 rounded-2xl flex items-center shadow-lg">
                        <Sparkles className="w-3 h-3 mr-1" /> NEW
                    </span>
                </div>
            )}
            {hasDiscount && (
                <div className="absolute top-4 right-4 z-20">
                    <span className="bg-rose-500 text-white text-xs font-bold px-3 py-2 rounded-2xl shadow-lg">
                        -{Math.round(Math.random() * 30 + 10)}%
                    </span>
                </div>
            )}

            {/* Image Container */}
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl mb-4 flex items-center justify-center h-64 relative overflow-hidden border border-gray-100">
                {product.image ? (
                    <img
                        // ⭐ GUNAKAN productImageUrl YANG SUDAH DIBERIKAN BASE URL
                        src={productImageUrl} 
                        alt={product.name}
                        className="h-full w-full object-cover transition-all duration-500 group-hover:scale-110"
                        // Jika gambar asli gagal, tampilkan placeholder generik
                        onError={(e) => { e.target.onerror = null; e.target.src = 'https://via.placeholder.com/256?text=No+Image'; }}
                    />
                ) : (
                    <div className="h-full w-full flex items-center justify-center bg-gray-200 rounded-2xl">
                        <Package className="w-12 h-12 text-gray-400" />
                    </div>
                )}

                {/* Hover Actions ... (tetap sama) */}
                <div className="absolute inset-0 bg-white/10 backdrop-blur-sm flex items-center justify-center space-x-4 opacity-0 group-hover:opacity-100 transition-all duration-500">

                    <button 
                        className="p-3 bg-white rounded-2xl text-gray-700 hover:text-teal-600 shadow-lg transition-all hover:scale-110"
                        onClick={(e) => { e.stopPropagation(); onProductClick(product.id); }}
                    >
                        <Eye className="w-5 h-5" />
                    </button>
                    <button 
                        className="p-3 bg-indigo-600 rounded-2xl text-white hover:bg-indigo-700 shadow-lg transition-all hover:scale-110"
                        onClick={(e) => { e.stopPropagation(); onAddToCart(product); }}
                    >
                        <ShoppingCart className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Product Info ... (tetap sama) */}
            <div className="space-y-2">
                <p className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                    {product.category_name || 'ELECTRONICS'}
                </p>
                <h3 className="text-lg font-black text-gray-900 line-clamp-2 leading-tight group-hover:text-indigo-700 transition-colors">
                    {product.name}
                </h3>
                <div className="flex items-center space-x-2">
                    <div className="flex text-amber-400">
                        {[...Array(5)].map((_, i) => (
                            <Star key={i} className="w-4 h-4 fill-current" />
                        ))}
                    </div>
                    <span className="text-sm text-gray-500">({Math.floor(Math.random() * 100) + 20})</span>
                </div>
                <div className="flex items-center justify-between pt-2">
                    <div className="flex flex-col space-y-1">
                        <span className="text-xl font-black text-indigo-600">
                            {idrPrice}
                        </span>
                        {hasDiscount && (
                            <span className="text-xs text-gray-400 line-through font-medium">{formatPriceToIDR(product.price * (1.2 + Math.random() * 0.2))}</span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};


// ⭐ Komponen SideFeaturedCard yang diperbarui dengan linkTo dan konten kustom
const SideFeaturedCard = ({ title, subtitle, displayPrice, bgColorClass, dummyImage, linkTo }) => ( 
    <a 
        href={linkTo} 
        className={`grid grid-cols-3 p-6 rounded-3xl shadow-xl border border-gray-100 h-[calc((500px-24px)/2)] overflow-hidden ${bgColorClass} cursor-pointer hover:shadow-indigo-200/50 transition-shadow duration-300`}
        onClick={(e) => { e.preventDefault(); window.location.href = linkTo; }}
    >
        
        {/* Teks Info (col-span-2) */}
        <div className="col-span-2 flex flex-col justify-center pr-4">
            <p className="text-sm font-semibold text-gray-500 mb-1">{subtitle}</p>
            <h3 className="text-xl font-black text-gray-900 mb-2 hover:text-indigo-600 transition-colors line-clamp-2">{title}</h3>
            <div className="flex items-baseline mb-3">
                <span className="text-lg font-black text-indigo-700">{displayPrice}</span>
            </div>
            
            <span 
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center mt-2"
            >
                View Details <ArrowRight className="w-3 h-3 ml-1" />
            </span>
        </div>

        {/* Gambar Produk */}
        <div className="col-span-1 h-full flex items-center justify-center bg-white rounded-2xl overflow-hidden">
            {/* ⭐ Gunakan dummyImage (Full URL/Import Lokal) */}
            <img
                src={dummyImage || PLACEHOLDER_URL}
                alt={title}
                className="h-full w-full object-cover"
                onError={(e) => { e.target.style.display = 'none'; }}
            />
        </div>
    </a>
);


const CategorySlider = ({ categories }) => {
    // ... (Kode CategorySlider tetap sama)
    const scrollContainerRef = useRef(null);
    const [showLeftArrow, setShowLeftArrow] = useState(false);
    const [showRightArrow, setShowRightArrow] = useState(true);

    const scroll = (direction) => {
        if (scrollContainerRef.current) {
            const scrollAmount = scrollContainerRef.current.clientWidth / 2;
            const newScrollLeft = scrollContainerRef.current.scrollLeft + (direction === 'left' ? -scrollAmount : scrollAmount);

            scrollContainerRef.current.scrollTo({
                left: newScrollLeft,
                behavior: 'smooth'
            });

            setTimeout(updateArrowVisibility, 300);
        }
    };

    const updateArrowVisibility = useCallback(() => {
        if (scrollContainerRef.current) {
            const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
            setShowLeftArrow(scrollLeft > 0);
            setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 10);
        }
    }, []);

    useEffect(() => {
        updateArrowVisibility();
        const currentRef = scrollContainerRef.current;
        if(currentRef) {
            currentRef.addEventListener('scroll', updateArrowVisibility);
        }
        window.addEventListener('resize', updateArrowVisibility);
        
        return () => {
            window.removeEventListener('resize', updateArrowVisibility);
            if(currentRef) {
                currentRef.removeEventListener('scroll', updateArrowVisibility);
            }
        };
    }, [categories, updateArrowVisibility]);

    return (
        <section className="my-20 relative">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-3xl font-black text-gray-900 mb-2">Shop by Category</h2>
                    <p className="text-md text-gray-600">Discover products from our premium categories</p>
                </div>

                <div className="flex space-x-2">
                    <button
                        onClick={() => scroll('left')}
                        className={`p-3 rounded-xl transition-all duration-300 ${
                            showLeftArrow
                                ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg hover:shadow-xl'
                                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        }`}
                        disabled={!showLeftArrow}
                    >
                        <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                        onClick={() => scroll('right')}
                        className={`p-3 rounded-xl transition-all duration-300 ${
                            showRightArrow
                                ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg hover:shadow-xl'
                                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        }`}
                        disabled={!showRightArrow}
                    >
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>
            </div>

            <div
                ref={scrollContainerRef}
                className="flex space-x-4 overflow-x-scroll scroll-smooth py-4 px-2 -mx-2 snap-x snap-mandatory"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }} 
            >
                {categories.map((category, index) => {
                    const colorIndex = index % softColorPalette.length;
                    const primaryColor = softColorPalette[colorIndex].primary;
                    const bgFrom = index % 3 === 0 ? 'from-indigo-100' : index % 3 === 1 ? 'from-rose-100' : 'from-teal-100';
                    const bgTo = index % 3 === 0 ? 'to-purple-100' : index % 3 === 1 ? 'to-amber-100' : 'to-cyan-100';

                    return (
                        <div
                            key={category.id}
                            className="flex-shrink-0 w-full xs:w-[calc((100%-1rem*1)/2)] sm:w-[calc((100%-1rem*2)/3)] md:w-[calc((100%-1rem*3)/4)] lg:w-[calc((100%-1rem*5)/6)] group cursor-pointer snap-start"
                        >
                            <div className="bg-white rounded-2xl p-4 shadow-md hover:shadow-lg border border-gray-100 transition-all duration-500 hover:scale-105 hover:border-indigo-300 h-64 flex flex-col justify-center items-center">
                                
                                <div className="relative mb-4">
                                    <div className={`w-24 h-24 mx-auto rounded-full bg-gradient-to-br ${bgFrom} ${bgTo} flex items-center justify-center p-2 group-hover:from-indigo-200 group-hover:to-purple-200 transition-all duration-500 overflow-hidden`}> 
                                        {category.image ? (
                                            <img
                                                src={`${API_BASE_URL}${category.image}`}
                                                alt={category.name}
                                                className="w-full h-full object-cover rounded-full group-hover:scale-110 transition-transform duration-500"
                                                onError={(e) => { e.target.style.display = 'none'; }}
                                            />
                                        ) : (
                                            <div className="w-12 h-12 rounded-full bg-indigo-200 flex items-center justify-center">
                                                <span className={`${primaryColor.replace('600', '700')} font-bold text-lg`}>{category.name.charAt(0)}</span>
                                            </div>
                                        )}
                                    </div>
                                    <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-indigo-600 text-white text-xs font-bold px-2 py-0.5 rounded-full whitespace-nowrap shadow-md">
                                        {Math.floor(Math.random() * 50) + 10} Products
                                    </div>
                                </div>

                                <div className="text-center pt-2">
                                    <h3 className="text-lg font-black text-gray-900 mb-2 group-hover:text-indigo-700 transition-colors line-clamp-1">
                                        {category.name}
                                    </h3>
                                    <button className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center justify-center space-x-1 group-hover:scale-105 transition-transform duration-300 mx-auto bg-indigo-50 px-3 py-1.5 rounded-lg hover:bg-indigo-100">
                                        <span>Shop Now</span>
                                        <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform duration-300" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
};

const UserFeedbackCard = ({ colorIndex }) => {
    const primaryColor = softColorPalette[colorIndex % softColorPalette.length].primary;
    const bgLight = softColorPalette[colorIndex % softColorPalette.length].bgLight;

    return (
        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-xl hover:shadow-indigo-200/50 transition-all duration-500">
            <div className="flex text-amber-400 mb-4">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-amber-400" />)}
            </div>
            <p className="text-gray-700 text-base italic mb-6">
                "The customer service was excellent, and the delivery was faster than expected. Truly a premium shopping experience."
            </p>
            <div className="flex items-center">
                <div className={`${bgLight} w-12 h-12 rounded-full flex items-center justify-center mr-4`}>
                    <span className={`${primaryColor.replace('600', '700')} font-bold`}>DS</span>
                </div>
                <div>
                    <p className="text-base font-black text-gray-900">David Stewart</p>
                    <p className={`text-sm ${primaryColor}`}>Verified Buyer</p>
                </div>
            </div>
        </div>
    );
};

export default function Home() {
    // >>> START: MENGAMBIL STATUS AUTHENTIKASI <<<
    const { isAuthenticated } = useAuth();
    // >>> END: MENGAMBIL STATUS AUTHENTIKASI <<<

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    
    const [notification, setNotification] = useState({ isVisible: false, message: '' });

    const navigate = useNavigate();
    const notificationTimeoutRef = useRef(null);

    const closeNotification = useCallback(() => {
        setNotification({ isVisible: false, message: '' });
    }, []);

    const handleProductClick = useCallback((productId) => {
        navigate(`/product/${productId}`);
    }, [navigate]);

    // ⭐ FUNGSI BARU UNTUK NAVIGASI KE /SHOP
    const handleShopNowClick = useCallback((e) => {
        // Mencegah navigasi penuh jika ini adalah event klik tombol di dalam hero
        if (e && typeof e.stopPropagation === 'function') {
            e.stopPropagation();
        }
        navigate(`/shop`);
    }, [navigate]);

    // ⭐ FUNGSI handleAddToCart yang MENGGUNAKAN cartService dari backend
    const handleAddToCart = useCallback(async (product) => {
        // 🚨 LOGIKA PENCEGAHAN AKSES JIKA BELUM LOGIN
        if (!isAuthenticated) {
            setNotification({
                isVisible: true,
                message: "Please log in first to add items to your cart."
            });
            setTimeout(() => navigate('/login'), 1000); 
            return;
        }

        if (!product || !product.id) return;
        
        try {
            // Menggunakan 'authToken' yang benar sesuai AuthContext yang diselaraskan
            const token = localStorage.getItem('authToken'); 
            const quantity = 1;

            // Panggil cartService.addToCart (sesuai dengan service yang Anda berikan)
            const response = await cartService.addToCart(product.id, quantity, token);
            
            // Backend seharusnya mengembalikan objek JSON yang sesuai
            setNotification({
                isVisible: true,
                message: response.message || `1 ${product.unit || 'Unit'} ${product.name} successfully added to cart!`
            });
            
            // Dispatch event untuk memberitahu komponen lain (seperti Navbar) agar me-refresh keranjang
            window.dispatchEvent(new Event('cartUpdated'));

        } catch (err) {
            console.error('Error adding to cart:', err);
            // Tangkap error dari throw di cartService dan tampilkan notifikasi error
            setNotification({
                isVisible: true,
                message: err.message || 'Failed to add item to cart. Please try again.'
            });
        }
        
        if (notificationTimeoutRef.current) {
            clearTimeout(notificationTimeoutRef.current);
        }
        
    }, [isAuthenticated, navigate]); 

    // ... (Kode setup lainnya tetap sama)
    const targetSaleDate = useRef(new Date(Date.now() + 24 * 60 * 60 * 1000)).current;

    // ⭐ KONTEN KUSTOM UNTUK HERO UTAMA
    const customHeroContent = {
        id: 'hero-mock-id',
        name: 'IPAD PRO 11',
        price: 32500000,
        oldPrice: 38990000,
        description: 'Performa grafis dan AI superior. Ditenagai chip M4 terbaru untuk kreasi tanpa batas.',
        category_name: 'Mobile & Tablets',
        image: DUMMY_HERO_IMAGE, // <-- Menggunakan gambar lokal
    };

    // ⭐ KONTEN KUSTOM UNTUK SIDE FEATURED CARDS
    const sideFeaturedMock = [
        { 
            id: 'mock-laptop', 
            title: "Smart Security Home Camera", 
            subtitle: "Smart Home", 
            displayPrice: formatPriceToIDR(19500000), 
            bgColorClass: 'bg-blue-100/50', 
            dummyImage: DUMMY_SIDE_IMAGE_1, // <-- Menggunakan gambar lokal
            linkTo: '/shop', 
        },
        { 
            id: 'mock-phone', 
            title: "Iphone 17 Pro", 
            subtitle: "Mobile & Tablets", 
            displayPrice: formatPriceToIDR(14500000), 
            bgColorClass: 'bg-stone-200/50', 
            dummyImage: DUMMY_SIDE_IMAGE_2, // <-- Menggunakan gambar lokal
            linkTo: '/shop', 
        },
    ];

    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                setError('');

                const [productsResponse, categoriesResponse] = await Promise.all([
                    apiService.getProducts(),
                    apiService.getCategories()
                ]);

                if (productsResponse.success) {
                    const productsWithUnit = productsResponse.products.map(p => ({
                        ...p,
                        unit: p.unit || 'Unit'
                    }));
                    setProducts(productsWithUnit);
                } else if (productsResponse.error) {
                    setError(`Products: ${productsResponse.error}`);
                }

                if (categoriesResponse.success) {
                    setCategories(categoriesResponse.categories);
                } else if (categoriesResponse.error) {
                    setError(prev => prev ? `${prev} | Categories: ${categoriesResponse.error}` : `Categories: ${categoriesResponse.error}`);
                }
            } catch (error) {
                console.error('Error loading data:', error);
                setError('Error connecting to server. Please ensure the backend is running on port 8080.');
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 font-sans">
                <Navbar />
                <div className={HEADER_HEIGHT_PADDING} />
                <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                    <div className="flex flex-col justify-center items-center h-64 bg-white rounded-3xl shadow-xl">
                        <Loader2 className="w-12 h-12 animate-spin text-indigo-600 mb-4" />
                        <p className="text-xl font-black text-indigo-600">Loading Premium Data...</p>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    const MAIN_CONTAINER_CLASS = "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8";

    // Hero Product tetap menggunakan customHeroContent
    const heroProduct = customHeroContent;

    const heroPrice = formatPriceToIDR(customHeroContent.price);
    const heroOldPrice = formatPriceToIDR(customHeroContent.oldPrice);

    const newArrivals = [...products]
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .slice(0, 8);


    return (
        <div className="min-h-screen bg-gray-50 font-sans">
            <Navbar />

            <CartNotification 
                message={notification.message}
                isVisible={notification.isVisible}
                onClose={closeNotification}
            />

            <div className={HEADER_HEIGHT_PADDING} aria-hidden="true" />

            <main className={MAIN_CONTAINER_CLASS}>

                {error && (
                    <div className="my-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-xl">
                        <div className="flex justify-between items-center">
                            <span className="font-medium">{error}</span>
                            <button
                                onClick={() => setError('')}
                                className="text-red-700 hover:text-red-900 font-bold"
                            >
                                ✕
                            </button>
                        </div>
                    </div>
                )}

                {/* 1. Hero Section (3 Cards) */}
                <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-20 pt-6">

                    {/* HERO UTAMA (MacBook Pro M4 Extreme) */}
                    <div 
                        className="lg:col-span-2 bg-neutral-900 text-white rounded-3xl shadow-2xl overflow-hidden h-[500px] grid grid-cols-3 cursor-pointer"
                        onClick={handleShopNowClick} // Klik mengarah ke /shop
                    >
                        <div className="col-span-2 p-12 flex flex-col justify-center relative">
                            <p className="text-sm font-semibold text-indigo-400 uppercase tracking-widest mb-3">{customHeroContent.category_name}</p>
                            <h2 className="text-5xl font-extrabold mb-4 leading-tight">{customHeroContent.name}</h2>
                            {/* Gunakan <p> untuk deskripsi */}
                            <p className="text-base text-gray-300 mb-8 line-clamp-3">
                                {customHeroContent.description}
                            </p>
                            <div className="flex items-baseline mb-6">
                                <span className="text-4xl font-black text-white">{heroPrice}</span>
                                <span className="text-lg text-indigo-300 line-through ml-4 hidden sm:inline">{heroOldPrice}</span> 
                            </div>
                            <button 
                                className="self-start bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-full transition-all duration-300 shadow-xl hover:shadow-indigo-500/50 uppercase tracking-wider"
                                onClick={handleShopNowClick} // Tombol mengarah ke /shop
                            >
                                Shop Now <ArrowRight className="w-5 h-5 ml-2 inline" />
                            </button>
                            
                            <div className="absolute bottom-6 left-12 flex space-x-2">
                                <div className="w-8 h-2 bg-white rounded-full"></div>
                                <div className="w-2 h-2 bg-white/50 rounded-full"></div>
                                <div className="w-2 h-2 bg-white/50 rounded-full"></div>
                            </div>
                        </div>

                        <div className="col-span-1 h-full flex items-center justify-center bg-white rounded-tl-3xl rounded-bl-3xl overflow-hidden"> 
                            {/* Tetap Gunakan DUMMY_HERO_IMAGE (Import Lokal) */}
                            <img
                                src={DUMMY_HERO_IMAGE}
                                alt={customHeroContent.name}
                                className="h-full w-full object-cover" 
                                onError={(e) => { e.target.style.display = 'none'; }}
                            />
                        </div>
                    </div>

                    {/* SIDE FEATURED CARDS (MacBook Air M4 & Samsung S24 Ultra) */}
                    <div className="lg:col-span-1 space-y-6">
                        {sideFeaturedMock.map((item) => (
                            <SideFeaturedCard 
                                key={item.id} 
                                title={item.title} 
                                subtitle={item.subtitle} 
                                displayPrice={item.displayPrice} 
                                bgColorClass={item.bgColorClass} 
                                dummyImage={item.dummyImage} // <-- Menggunakan gambar lokal
                                linkTo={item.linkTo} 
                            />
                        ))}
                    </div>
                </section>

                {/* 3. Key Feature/Promotion Cards ... */}
                <section className="my-20">
                    <h2 className="text-4xl font-black text-gray-900 mb-10 text-center">Our Premium Services & Promotions</h2>
                    <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-6 p-8 bg-gradient-to-r from-white to-gray-50 rounded-3xl border border-gray-100 shadow-xl">
                        {keyFeatures.map((feature, index) => (
                            <MinimalFeatureCard
                                key={index}
                                title={feature.title}
                                icon={feature.icon}
                                iconColor={feature.iconColor}
                                colorIndex={feature.colorIndex}
                            />
                        ))}
                    </div>
                </section>

                {/* 4. Promo Banner Strip ... */}
                <section className="my-16">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <PromoCard
                            title="Summer Sale"
                            subtitle="Limited time offer"
                            discount="50% OFF"
                            color="from-rose-500 to-fuchsia-500"
                            icon={Tag}
                        />
                        <PromoCard
                            title="New Collection"
                            subtitle="Fresh arrivals"
                            discount="30% OFF"
                            color="from-teal-500 to-cyan-500"
                            icon={Sparkles}
                        />
                        <PromoCard
                            title="Flash Deal"
                            subtitle="Ending soon"
                            discount="60% OFF"
                            color="from-amber-500 to-orange-500"
                            icon={Zap}
                        />
                    </div>
                </section>

                {/* 5. Category Slider */}
                {categories.length > 0 && <CategorySlider categories={categories} />}

                {/* 7. New Arrivals (Diperbarui dengan onProductClick dan onAddToCart) */}
                <section className="my-20">
                    <div className="flex justify-between items-center mb-12">
                        <div>
                            <div className="flex items-center space-x-3 mb-3">
                                <Clock className="w-8 h-8 text-indigo-600" />
                                <h2 className="text-4xl font-black text-gray-900">New Arrivals</h2>
                            </div>
                            <p className="text-lg text-gray-600">Fresh products just added to our collection</p>
                        </div>
                        <a href="/shop" className="text-base font-semibold text-indigo-600 hover:text-indigo-800 flex items-center transition-colors bg-indigo-50 px-6 py-3 rounded-2xl hover:bg-indigo-100">
                            View All Products <ArrowRight className="w-5 h-5 ml-2" />
                        </a>
                    </div>

                    {newArrivals.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                            {newArrivals.map((product, index) => (
                                <ProductCard 
                                    key={product.id || index} 
                                    product={product} 
                                    showNewBadge={true} 
                                    onProductClick={handleProductClick} 
                                    onAddToCart={handleAddToCart}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-16 bg-white rounded-3xl shadow-xl border border-gray-100">
                            <TrendingUp className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-gray-900 mb-2">No New Arrivals Yet</h3>
                            <p className="text-gray-600">Check back soon for new products!</p>
                        </div>
                    )}
                </section>

                {/* 8. Mega Promo Banner with Countdown ... */}
                <section className="my-20">
                    <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-12 rounded-3xl shadow-2xl text-white relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full blur-3xl"></div>
                        <div className="relative z-10">
                            <div className="flex justify-between items-center">
                                <div className="max-w-lg">
                                    <h2 className="text-4xl font-black mb-4">MEGA SALE ENDING SOON!</h2>
                                    <p className="text-indigo-100 text-lg mb-6">Don't miss out on our biggest sale of the year. Limited time offer with massive discounts.</p>
                                    <button className="bg-white text-neutral-900 font-bold py-3 px-8 rounded-2xl hover:bg-gray-100 transition-colors shadow-lg">
                                        Shop The Sale
                                    </button>
                                </div>
                                <div className="text-center hidden sm:block">
                                    <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-6 border border-white/30">
                                        <CountdownTimer targetDate={targetSaleDate} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 9. Mini Promo Strip ... */}
                <section className="my-16">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <MiniPromoBanner
                            title="Free Shipping"
                            subtitle="On orders above Rp 500.000"
                            cta="Learn More"
                            bgClass="bg-gradient-to-r from-teal-500 to-emerald-500"
                        />
                        <MiniPromoBanner
                            title="VIP Member"
                            subtitle="Join our premium program"
                            cta="Join Now"
                            bgClass="bg-gradient-to-r from-rose-500 to-pink-500"
                        />
                    </div>
                </section>

                {/* 10. Trust Badges ... */}
                <section className="my-16">
                    <div className="bg-white rounded-3xl p-8 shadow-xl border border-gray-100">
                        <div className="text-center mb-8">
                            <h3 className="text-2xl font-black text-gray-900 mb-2">Why Customers Trust Us</h3>
                            <p className="text-gray-600">Join thousands of satisfied customers</p>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                            {[
                                { icon: BadgeCheck, text: "Verified Products" },
                                { icon: Shield, text: "Secure Payment" },
                                { icon: Clock4, text: "Fast Delivery" },
                                { icon: MessageCircle, text: "24/7 Support" }
                            ].map((item, index) => (
                                <div key={index} className="text-center">
                                    <div className="bg-indigo-100 w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3">
                                        <item.icon className="w-6 h-6 text-indigo-600" />
                                    </div>
                                    <div className="text-sm font-medium text-gray-700">{item.text}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* 11. User Feedbacks ... */}
                <section className="my-20">
                    <h2 className="text-3xl font-black text-gray-900 mb-10 flex justify-between items-center">
                        Customer Reviews 
                        <div className="flex space-x-3">
                            <button className="p-3 bg-gray-200 rounded-full hover:bg-gray-300 text-gray-700 transition-colors"><ChevronLeft className="w-5 h-5" /></button>
                            <button className="p-3 bg-gray-200 rounded-full hover:bg-gray-300 text-gray-700 transition-colors"><ChevronRight className="w-5 h-5" /></button>
                        </div>
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <UserFeedbackCard colorIndex={0} />
                        <UserFeedbackCard colorIndex={1} />
                        <UserFeedbackCard colorIndex={2} />
                    </div>
                </section>

                {/* 12. Final CTA Section ... */}
                <section className="my-20">
                    <div className="bg-neutral-900 rounded-3xl p-12 text-white text-center shadow-2xl">
                        <h2 className="text-4xl font-black mb-4">Ready to Shop?</h2>
                        <p className="text-gray-300 text-lg mb-8 max-w-2xl mx-auto">
                            Join thousands of satisfied customers and experience premium shopping like never before.
                        </p>
                        <div className="flex justify-center space-x-4">
                            <button className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-2xl transition-colors shadow-lg hover:shadow-indigo-500/50">
                                Start Shopping
                            </button>
                            <button className="bg-transparent hover:bg-white/10 text-white font-bold py-3 px-8 rounded-2xl transition-colors border border-white/50">
                                Learn More
                            </button>
                        </div>
                    </div>
                </section>

            </main>

            <Footer />
        </div>
    );
}