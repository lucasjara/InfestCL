// Lucide Icons - tree-shaken imports
import { createIcons, Home, Sparkles, Bot, Image, Sparkle, X, ChevronDown, ChevronUp, Search, Loader2, AlertCircle, CheckCircle, Info, Star, Award, Trophy, Medal, Ghost, Sword, Zap, Flame, Droplet, Leaf, Cloud, Bolt, Skull, Heart, Shield, Crown, Gem, BookOpen, MapPin, Clock, User, Users, Settings, Menu, ChevronLeft, ChevronRight } from 'lucide';

createIcons({ icons: { Home, Sparkles, Bot, Image, Sparkle, X, ChevronDown, ChevronUp, Search, Loader2, AlertCircle, CheckCircle, Info, Star, Award, Trophy, Medal, Ghost, Sword, Zap, Flame, Droplet, Leaf, Cloud, Bolt, Skull, Heart, Shield, Crown, Gem, BookOpen, MapPin, Clock, User, Users, Settings, Menu, ChevronLeft, ChevronRight } });

// Expose globally for dynamic views
window.lucide = { createIcons, icons: { Home, Sparkles, Bot, Image, Sparkle, X, ChevronDown, ChevronUp, Search, Loader2, AlertCircle, CheckCircle, Info, Star, Award, Trophy, Medal, Ghost, Sword, Zap, Flame, Droplet, Leaf, Cloud, Bolt, Skull, Heart, Shield, Crown, Gem, BookOpen, MapPin, Clock, User, Users, Settings, Menu, ChevronLeft, ChevronRight } };

// QRCode - lazy loaded when needed
let QRCodeModule = null;
window.QRCodeGenerator = {
    async toDataURL(...args) {
        if (!QRCodeModule) {
            QRCodeModule = await import('qrcode');
        }
        return QRCodeModule.default.toDataURL(...args);
    },
    async toCanvas(...args) {
        if (!QRCodeModule) {
            QRCodeModule = await import('qrcode');
        }
        return QRCodeModule.default.toCanvas(...args);
    }
};

// SweetAlert2 - lazy loaded when needed
let SwalModule = null;
Object.defineProperty(window, 'Swal', {
    get() {
        if (!SwalModule) {
            SwalModule = import('sweetalert2').then(m => {
                import('sweetalert2/dist/sweetalert2.min.css');
                return m.default;
            });
        }
        return SwalModule;
    },
    configurable: true
});

import { initializeAlbumPage } from './album/album.js';

initializeAlbumPage();