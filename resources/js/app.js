// Lucide Icons - tree-shaken imports
import { createIcons, Home, Sparkles, Bot, Image, Globe, Sparkle, X, ChevronDown, ChevronUp, Search, Loader2, AlertCircle, CheckCircle, Info, Star, Award, Trophy, Medal, Ghost, Sword, Swords, Zap, Flame, Droplet, Leaf, Cloud, Bolt, Skull, Heart, Shield, Crown, Gem, BookOpen, MapPin, Clock, User, Users, Settings, Menu, ChevronLeft, ChevronRight, Layers, Tag, AlignLeft, BarChart3, Lock, GitBranch, EyeOff, PlayingCard, PlayingCardsFan, Download, Box, Wand } from 'lucide';
import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';

const icons = {
    Home, Sparkles, Bot, Image, Globe, Sparkle, X, ChevronDown, ChevronUp, Search, Loader2,
    AlertCircle, CheckCircle, Info, Star, Award, Trophy, Medal, Ghost, Sword, Swords, Zap,
    Flame, Droplet, Leaf, Cloud, Bolt, Skull, Heart, Shield, Crown, Gem, BookOpen, MapPin,
    Clock, User, Users, Settings, Menu, ChevronLeft, ChevronRight, Layers, Tag, AlignLeft,
    BarChart3, Lock, GitBranch, EyeOff, PlayingCard, PlayingCardsFan, Download, Box,
    Cube: Box, Wand,
};

createIcons({ icons });

// Expose globally for dynamic views
window.lucide = { createIcons, icons };
window.Swal = Swal;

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