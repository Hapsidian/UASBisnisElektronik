import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
    Menu, X, ShoppingCart, User, Search, ChevronDown, Heart, Package2, List, 
    Laptop, Watch, Smartphone, Dumbbell, Grid3X3, Package
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx'; 
// ⭐ IMPORT cartService dari file service
import { cartService } from '../services/CartService'; 

export const HEADER_HEIGHT_PADDING = "pt-[136px]"; 

// ************ KONSTANTA API BARU ************
const API_BASE_URL = 'http://localhost:8080'; 

// --- Helper Function: Get Initials ---
const getInitials = (name) => {
    if (!name) return 'AC'; 
    
    const parts = name.split(' ').filter(p => p.length > 0);
    
    if (parts.length >= 2) {
        return parts[0][0].toUpperCase() + parts[1][0].toUpperCase();
    }
    if (parts.length === 1) {
        return parts[0].substring(0, 2).toUpperCase();
    }
    return 'AC';
};
// -------------------------------------

// --- Static Data (Dipertahankan untuk struktur navigasi lain/mobile jika diperlukan) ---
const staticCategories = [
    { title: 'Laptop & PC', icon: Laptop, subCategories: ['Laptop', 'Desktop', 'Monitor'] },
    { title: 'Mobile', icon: Smartphone, subCategories: ['Smartphones', 'Tablets', 'Aksesoris Mobile'] },
    { title: 'Watches', icon: Watch, subCategories: ['Smartwatch', 'Analog'] },
];

const bottomNavLinks = [
    { title: 'Popular', href: '/popular', isDropdown: false },
    { title: 'Shop', href: '/shop', isDropdown: false },
    { title: 'Contact', href: '/contact', isDropdown: false },
    { title: 'Pages', href: '#', isDropdown: true, dropdownItems: ['About Us', 'FAQ', 'Privacy Policy'] },
    { title: 'Blogs', href: '#', isDropdown: true, dropdownItems: ['Latest News', 'Guides', 'Reviews'] },
    { title: 'Best Selling', href: '/best', isDropdown: false, isHighlight: true, badge: 'SALE' },
];
// -------------------------------------

// --- DropdownLink (DIMODIFIKASI untuk Best Selling hover warna biru tanpa garis) ---
const DropdownLink = ({ link }) => {
    const [isOpen, setIsOpen] = useState(false);
    const hasDropdown = link.isDropdown;
    const isHighlight = link.isHighlight;

    const linkClasses = `flex items-center text-sm font-semibold transition-colors duration-200 h-full ${
        isHighlight 
            ? 'text-red-600 group-hover:text-indigo-600' // Best Selling: Default merah, Hover biru
            : 'text-neutral-700 group-hover:text-indigo-600' // Lainnya: Default netral, Hover biru
    }`;
    
    const LinkComponent = link.href.startsWith('/') && link.href !== '#' ? Link : 'a';

    const lineColorClass = 'bg-indigo-600'; 

    return (
        <div 
            className="relative h-full flex items-center z-30 group px-3"
            onMouseEnter={() => hasDropdown && setIsOpen(true)}
            onMouseLeave={() => hasDropdown && setIsOpen(false)}
        >
            {/* Garis Underline yang dianimasikan (Hanya untuk non-highlight links) */}
            {!isHighlight && (
                <span 
                    // Garis diposisikan di atas (top-0)
                    className={`absolute left-0 top-0 h-0.5 ${lineColorClass} transition-all duration-300 ease-out 
                        group-hover:w-full w-0`}
                ></span>
            )}
            
            <LinkComponent 
                to={LinkComponent === Link ? link.href : undefined} 
                href={LinkComponent === 'a' ? link.href : undefined} 
                className={linkClasses}
            >
                {link.title}
                {hasDropdown && <ChevronDown className={`ml-1 w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />}
                {link.badge && (
                    <span className="ml-2 bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded-full uppercase">
                        {link.badge}
                    </span>
                )}
            </LinkComponent>

            {hasDropdown && isOpen && (
                <div className="absolute top-full mt-1 w-40 bg-white border border-gray-200 shadow-lg rounded-lg overflow-hidden z-50">
                    {link.dropdownItems.map((item, index) => (
                        <a 
                            key={index} 
                            href="#" 
                            className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-indigo-600 transition-colors"
                        >
                            {item}
                        </a>
                    ))}
                </div>
            )}
        </div>
    );
};

// ************ KOMPONEN MODIFIKASI: AllCategoriesDropdown ************
const AllCategoriesDropdown = ({ apiCategories }) => {
    const [isOpen, setIsOpen] = useState(false);
    const allCategories = apiCategories; 

    if (allCategories.length === 0) return null;

    return (
        <div 
            className="relative h-12 flex items-center z-50 flex-shrink-0"
            onMouseEnter={() => setIsOpen(true)}
            onMouseLeave={() => setIsOpen(false)}
        >
            <button 
                className="flex items-center h-full px-4 py-2 text-sm font-semibold text-neutral-700 bg-gray-100 hover:bg-gray-200 transition-colors duration-200 border border-gray-200 rounded-lg whitespace-nowrap"
                aria-label="All Categories"
            >
                <List className="w-4 h-4 mr-2 text-indigo-600" />
                All Categories
                <ChevronDown className={`ml-2 w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && (
                <div className="absolute top-full left-0 mt-1 w-64 bg-white border border-gray-200 shadow-xl rounded-lg z-50 overflow-hidden">
                    {allCategories.map((category) => (
                        <Link
                            key={category.id}
                            // ⭐ PERUBAHAN: Arahkan ke /shop dengan query filter
                            to={`/shop?category=${encodeURIComponent(category.name.toUpperCase())}`}
                            className="flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors border-b border-gray-100 last:border-b-0"
                            onClick={() => setIsOpen(false)}
                        >
                            <span className="font-medium">{category.name}</span>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
};

// --- Komponen Utama (Navbar) ---
export default function Navbar() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false); 
    const [categories, setCategories] = useState([]); 
    const { isAuthenticated, user, logout } = useAuth(); 
    const navigate = useNavigate();

    // ⭐ STATE BARU UNTUK HITUNG PRODUK
    const [cartCount, setCartCount] = useState(0); 

    const fetchCategories = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/category/list`); 
            const data = await response.json();
            
            if (data.success && Array.isArray(data.categories)) {
                setCategories(data.categories);
            } else {
                console.error('Failed to fetch categories:', data.message);
                setCategories([]); 
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
            setCategories([]); 
        }
    };

    // ⭐ FUNGSI BARU: Mengambil jumlah produk unik di keranjang (API)
    const fetchCartCount = useCallback(async () => {
        if (!isAuthenticated) {
            setCartCount(0); // Reset jika tidak login
            return;
        }

        try {
            const token = localStorage.getItem('authToken');
            if (!token) {
                setCartCount(0);
                return;
            }
            // Panggil cartService untuk mendapatkan count
            const response = await cartService.getCartCount(token);
            
            if (response.success && typeof response.count === 'number') {
                // Backend /cart/count harus mengembalikan jumlah produk unik (bukan total quantity)
                setCartCount(response.count); 
            } else {
                setCartCount(0);
            }
        } catch (error) {
            console.error("Failed to fetch cart count:", error);
            setCartCount(0);
        }
    }, [isAuthenticated]);

    useEffect(() => {
        fetchCategories(); 
        fetchCartCount(); // Panggil saat mount
        
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 136); 
        };

        const handleCartUpdate = () => {
            fetchCartCount(); // Panggil saat event 'cartUpdated' di-dispatch (dari Home atau Cart page)
        };

        window.addEventListener('scroll', handleScroll);
        window.addEventListener('cartUpdated', handleCartUpdate); // Listener event kustom
        
        return () => {
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('cartUpdated', handleCartUpdate);
        };
    }, [fetchCartCount]); // Ditambahkan fetchCartCount ke dependencies
    
    const handleLogoutAndRedirect = () => {
        logout(); 
        setCartCount(0); // Reset cart count saat logout
        navigate('/login'); 
    };

    const regularLinks = bottomNavLinks.filter(link => !link.isHighlight);
    const highlightLink = bottomNavLinks.find(link => link.isHighlight);

    const userDisplayName = user?.username || 'Account';
    const initials = getInitials(user?.username); 
    const isAdmin = user?.role === 'admin';

    const TopHeader = (
        <div className="h-20 flex items-center py-4">
            {/* Logo */}
            <Link to="/" className="flex items-center flex-shrink-0 mr-6">
                <div className="bg-indigo-600 w-8 h-8 rounded-lg flex items-center justify-center text-white mr-2">
                    <Package2 className="w-5 h-5" />
                </div>
                <span className="text-2xl font-extrabold tracking-tight text-neutral-900">
                    DigitalPoint
                </span>
            </Link>

            {/* ************ ALL CATEGORIES DROPDOWN ************ */}
            <div className='hidden lg:flex flex-shrink-0 ml-6'> 
                <AllCategoriesDropdown apiCategories={categories} />
            </div>

            {/* Search Bar Besar - Full Width */}
            <div className="flex-grow max-w-2xl hidden lg:flex h-12 border border-gray-200 rounded-lg overflow-hidden shadow-sm mx-6">
                <input
                    type="search"
                    placeholder="I am shopping for..."
                    className="flex-grow px-4 text-base text-neutral-800 focus:outline-none focus:ring-0 bg-white placeholder-gray-400"
                />
                <button 
                    className="flex items-center justify-center px-4 bg-gray-50 text-neutral-700 hover:text-indigo-600 transition-colors"
                >
                    <Search className="w-5 h-5" />
                </button>
            </div>

            {/* Ikon Aksi (Tambahkan ml-auto untuk dorong ke kanan) */}
            <div className="flex items-center space-x-6 ml-auto z-40"> 
                
                {/* User/Account Conditional Rendering */}
                {isAuthenticated ? (
                    <div className="relative group flex items-center z-[60] h-full"> 
                        <div className="flex items-center h-full">
                            <div 
                                className="w-8 h-8 rounded-full border-2 border-indigo-500 flex items-center justify-center font-bold text-white bg-indigo-600 text-sm cursor-pointer transition-transform hover:scale-105"
                                title={userDisplayName}
                            >
                                {initials}
                            </div>
                        </div>

                        {/* Dropdown Menu Logout */}
                        <div className="absolute top-0 right-0 w-40 pt-10 pb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none group-hover:pointer-events-auto z-50">
                            <div className="bg-white border border-gray-200 shadow-xl rounded-lg overflow-hidden mt-4"> 
                                <p className="px-4 py-2 text-sm text-neutral-900 font-semibold border-b border-gray-100 truncate">{userDisplayName}</p>
                                <Link to="/profile" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">My Profile</Link>
                                
                                {isAdmin && (
                                    <Link to="/admin" className="block px-4 py-2 text-sm text-indigo-600 font-semibold hover:bg-indigo-50">Admin Dashboard</Link>
                                )}

                                <button 
                                    onClick={handleLogoutAndRedirect} 
                                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 font-semibold"
                                >
                                    Log Out
                                </button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <Link to="/login" className="flex items-center text-neutral-700 hover:text-indigo-600 transition-colors">
                        <User className="w-6 h-6" />
                        <div className="hidden sm:block ml-3 text-sm">
                            <p className="text-xs text-gray-500">ACCOUNT</p>
                            <p className="font-semibold whitespace-nowrap">Sign In / Register</p>
                        </div>
                    </Link>
                )}
                
                 {/* My Orders */}
                <Link to="/orders" className="relative text-neutral-700 hover:text-blue-600 transition-colors">
                    <Package className="w-6 h-6" />
                </Link>

                {/* Cart (Keranjang) */}
                <Link to="/cart" className="relative text-neutral-700 hover:text-indigo-600 transition-colors">
                    <ShoppingCart className="w-6 h-6" />
                    {/* ⭐ GANTI DENGAN STATE cartCount */}
                    {cartCount > 0 && (
                        <span className="absolute -top-1 -right-2 inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-indigo-600 rounded-full">
                            {cartCount}
                        </span>
                    )}
                </Link>

                {/* Mobile Menu Toggle (di layar kecil) */}
                <button
                    className="lg:hidden text-neutral-700 hover:text-indigo-600"
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    aria-label="Menu Mobile"
                >
                    {isMenuOpen ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
                </button>
            </div>
        </div>
    );

    const BottomNav = (
        <nav className="h-14 border-t border-gray-100 hidden lg:flex items-center justify-between max-w-7xl mx-auto px-6 lg:px-8 z-30">
            <div className="flex space-x-6 h-full">
                {regularLinks.map((link, index) => (
                    <DropdownLink key={index} link={link} />
                ))}
            </div>
            
            {highlightLink && (
                <div className="flex-shrink-0">
                    <DropdownLink link={highlightLink} />
                </div>
            )}
        </nav>
    );

    return (
        <>
            {/* Main Header Container (Fixed) */}
            <header 
                className={`fixed top-0 left-0 w-full bg-white shadow-lg transition-shadow duration-300 z-40 ${
                    isScrolled ? 'shadow-2xl' : '' 
                }`}
            >
                <div className="max-w-7xl mx-auto px-6 lg:px-8">
                    {TopHeader}
                </div>

                {/* Bottom Navigation Bar */}
                <div className={`transition-all duration-300 ${
                    isScrolled 
                        ? 'hidden' 
                        : 'block'
                }`}>
                    {BottomNav}
                </div>
            </header>
            
            {/* Mobile Menu Overlay/Sidebar (TETAP SAMA) */}
            <div className={`fixed inset-0 bg-white transform transition-transform duration-300 ease-in-out lg:hidden z-50 ${
                isMenuOpen ? 'translate-x-0' : 'translate-x-full'
            }`}>
                <div className="flex justify-end p-6">
                    <button onClick={() => setIsMenuOpen(false)}>
                        <X className="w-8 h-8 text-neutral-900" />
                    </button>
                </div>
                <div className="p-6 space-y-4">
                    <h3 className="text-lg font-bold text-gray-900 mb-2 border-b pb-2">All Categories</h3>
                    
                    {categories.length > 0 ? (
                        categories.map((category) => (
                            <Link
                                key={category.id}
                                to={`/shop?category=${encodeURIComponent(category.name.toUpperCase())}`}
                                className="flex items-center px-4 py-2 text-base font-medium text-neutral-800 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg"
                                onClick={() => setIsMenuOpen(false)}
                            >
                                {category.name}
                            </Link>
                        ))
                    ) : (
                        <>
                            {staticCategories.map((category, index) => (
                                <div key={`mobile-static-${index}`}>
                                    <div className="flex items-center px-4 py-2 text-base font-medium text-neutral-800 hover:bg-gray-100 rounded-lg">
                                        {category.title}
                                    </div>
                                    <div className="pl-6">
                                        {category.subCategories.map((subCat, subIndex) => (
                                            <a
                                                key={subIndex}
                                                href={`/shop?q=${subCat}`}
                                                className="block py-2 text-sm text-gray-600 hover:text-indigo-600 transition-colors"
                                                onClick={() => setIsMenuOpen(false)}
                                            >
                                                {subCat}
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </>
                    )}
                    
                    {[...staticCategories, ...categories].length > 0 && <hr className='border-gray-200 mt-4' />}

                    {[...regularLinks, highlightLink].filter(Boolean).map((link, index) => (
                        <Link 
                            key={index} 
                            to={link.href} 
                            className={`block px-4 py-3 text-lg font-medium rounded-lg ${
                                link.isHighlight ? 'text-red-600 bg-red-50' : 'text-neutral-800 hover:bg-gray-100'
                            }`}
                            onClick={() => setIsMenuOpen(false)}
                        >
                            {link.title} {link.badge && <span className="ml-2 bg-red-600 text-white text-xs px-2 py-0.5 rounded">SALE</span>}
                        </Link>
                    ))}
                    
                    {isAuthenticated ? (
                        <button 
                            onClick={() => { handleLogoutAndRedirect(); setIsMenuOpen(false); }} 
                            className="w-full block px-4 py-3 text-lg font-medium text-red-600 bg-red-50 rounded-lg border border-red-200"
                        >
                            Log Out ({userDisplayName})
                        </button>
                    ) : (
                        <Link 
                            to="/login" 
                            className="w-full block px-4 py-3 text-lg font-medium text-indigo-600 hover:bg-indigo-50 rounded-lg border border-indigo-200"
                            onClick={() => setIsMenuOpen(false)}
                        >
                            Sign In / Register
                        </Link>
                    )}
                </div>
            </div>
        </>
    );
}