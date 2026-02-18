// import { NavFooter } from '@/components/nav-footer';
// import { NavMain } from '@/components/nav-main';
// import { NavUser } from '@/components/nav-user';
// import {
//     Sidebar,
//     SidebarContent,
//     SidebarFooter,
//     SidebarHeader,
//     SidebarMenu,
//     SidebarMenuButton,
//     SidebarMenuItem,
// } from '@/components/ui/sidebar';
// import { dashboard } from '@/routes';
// import { type NavItem } from '@/types';
// import { Link } from '@inertiajs/react';
// import { BookOpen, Folder, LayoutGrid, Users,Contact,
//     ClipboardList,Layers,Gem,ShoppingCart,
//     Shield,KeyRound,Calculator,SquareDashedKanban,List,LucideIcon ,PackageSearch} from 'lucide-react';
// import AppLogo from './app-logo';

// import { PageProps } from '@/types';



// // --- Define NavItem type WITH permission ---
// interface NavItem {
//     title: string;
//     href: string;
//     icon: LucideIcon;
//     permission?: string; // <-- This is the permission name to check
// }

// // --- Define all nav items with their permissions ---
// const mainNavItems: NavItem[] = [
//     { title: 'Dashboard', href: '/dashboard', icon: LayoutGrid },
//     { title: 'Point of Sale', href: '/pos', icon: Calculator },
//     { title: 'Sales History', href: '/sales', icon: List },
//     { title: 'Purchases', href: '/purchases', icon: ShoppingCart, permission: 'view-purchases' },

//     // Admin Section
//     { title: 'Products', href: '/products', icon: PackageSearch, permission: 'access-admin-area' },
//     { title: 'Suppliers', href: '/suppliers', icon: Users, permission: 'access-admin-area' },
//     { title: 'Customers', href: '/customers', icon: Contact, permission: 'access-admin-area' },
//     { title: 'Glass Stock', href: '/glass-stock-types', icon: ClipboardList, permission: 'access-admin-area' },
//     { title: 'Glass Types', href: '/glass-types', icon: Layers, permission: 'access-admin-area' },
//     { title: 'Glass Grades', href: '/glass-grades', icon: Gem, permission: 'access-admin-area' },

//     // Super Admin Section
//     { title: 'User Management', href: '/users', icon: Users, permission: 'access-admin-area' },
//     { title: 'Roles', href: '/roles', icon: Shield, permission: 'access-admin-area' },
//     { title: 'Permissions', href: '/permissions', icon: KeyRound, permission: 'access-admin-area' },
// ];

// // const mainNavItems: NavItem[] = [
// //     {
// //         title: 'Dashboard',
// //         href: dashboard(),
// //         icon: LayoutGrid,
// //     },
// //      {
// //         title: 'Suppliers',
// //         href: '/suppliers',
// //         icon: Users, // Or any icon you prefer
// //     },
// //     {
// //         title: 'Customers',
// //         href: '/customers',
// //         icon: Contact, // Or any icon you prefer
// //     },
// //     {
// //         title: 'Glass Stock', // The main "SKU"
// //         href: '/glass-stock-types',
// //         icon: ClipboardList,
// //     },
// //     {
// //         title: 'Glass Types',
// //         href: '/glass-types',
// //         icon: Layers, 
// //     },
// //     {
// //         title: 'Glass Grades',
// //         href: '/glass-grades',
// //         icon: Gem, 
// //     },
// //     {
// //         title: 'Purchases',
// //         href: '/purchases',
// //         icon: ShoppingCart,
// //     },
// //     {
// //         title: 'Point of Sale',
// //         href: '/pos',
// //         icon: Calculator,
// //     },
// //     {
// //         title: 'Sales History',
// //         href: '/sales',
// //         icon: List,
// //     },
// //         {
// //         title: 'Products',
// //         href: '/products',
// //         icon: SquareDashedKanban,
// //     },
// //     {
// //         title: 'Permissions',
// //         href: '/permissions',
// //         icon: KeyRound,
// //     },
// //     {
// //         title: 'Roles',
// //         href: '/roles',
// //         icon: Shield,
// //     },
// //     {
// //         title: 'User Management',
// //         href: '/users',
// //         icon: Users,
// //     },

// // ];

// const footerNavItems: NavItem[] = [
//     {
//         title: 'Repository',
//         href: 'https://github.com/laravel/react-starter-kit',
//         icon: Folder,
//     },
//     {
//         title: 'Documentation',
//         href: 'https://laravel.com/docs/starter-kits#react',
//         icon: BookOpen,
//     },

// ];

// export function AppSidebar() {
//     return (
//         <Sidebar collapsible="icon" variant="inset">
//             <SidebarHeader>
//                 <SidebarMenu>
//                     <SidebarMenuItem>
//                         <SidebarMenuButton size="lg" asChild>
//                             <Link href={dashboard()} prefetch>
//                                 <AppLogo />
//                             </Link>
//                         </SidebarMenuButton>
//                     </SidebarMenuItem>
//                 </SidebarMenu>
//             </SidebarHeader>

//             <SidebarContent>
//                 <NavMain items={mainNavItems} />
//             </SidebarContent>

//             <SidebarFooter>
//                 <NavFooter items={footerNavItems} className="mt-auto" />
//                 <NavUser />
//             </SidebarFooter>
//         </Sidebar>
//     );
// }







// import { NavFooter } from '@/components/nav-footer';
// import { NavMain } from '@/components/nav-main';
// import { NavUser } from '@/components/nav-user';
// import {
//     Sidebar,
//     SidebarContent,
//     SidebarFooter,
//     SidebarHeader,
//     SidebarMenu,
//     SidebarMenuButton,
//     SidebarMenuItem,
// } from '@/components/ui/sidebar';
// // import { dashboard } from '@/routes'; // <-- REMOVED THIS, it's safer to use hard-coded strings
// import { type NavItem as FooterNavItem } from '@/types'; // Renamed to avoid conflict
// import { Link, usePage } from '@inertiajs/react'; // <-- ADDED usePage
// import {
//     BookOpen, Folder, LayoutGrid, Users, Contact,
//     ClipboardList, Layers, Gem, ShoppingCart,
//     Shield, KeyRound, Calculator, SquareDashedKanban, List, LucideIcon, PackageSearch
// } from 'lucide-react';
// import AppLogo from './app-logo';

// import { PageProps } from '@/types'; // <-- ADDED THIS

// // --- Define NavItem type WITH permission ---
// // (This name is used by mainNavItems)
// interface NavItem {
//     title: string;
//     href: string;
//     icon: LucideIcon;
//     permission?: string; // <-- This is the permission name to check
// }

// // --- Define all nav items with their permissions ---
// // (You had this correct)
// const mainNavItems: NavItem[] = [
//     { title: 'Dashboard', href: '/dashboard', icon: LayoutGrid }, // No permission needed
//     { title: 'Point of Sale', href: '/pos', icon: Calculator }, // No permission needed
//     { title: 'Sales History', href: '/sales', icon: List }, // No permission needed
//     { title: 'Purchases', href: '/purchases', icon: ShoppingCart, permission: 'view-purchases' }, // Salesperson & Admin
//     { title: 'Products', href: '/products', icon: PackageSearch, permission: 'manage-products' }, // Admin only
//     { title: 'Suppliers', href: '/suppliers', icon: Users, permission: 'manage-suppliers' }, // Admin only
//     { title: 'Customers', href: '/customers', icon: Contact, permission: 'manage-customers' }, // Admin only
//     { title: 'Glass Stock', href: '/glass-stock-types', icon: ClipboardList, permission: 'manage-glass-definitions' }, // Admin only
//     { title: 'Glass Types', href: '/glass-types', icon: Layers, permission: 'manage-glass-definitions' }, // Admin only
//     { title: 'Glass Grades', href: '/glass-grades', icon: Gem, permission: 'manage-glass-definitions' }, // Admin only
//     { title: 'User Management', href: '/users', icon: Users, permission: 'manage-users' }, // Admin only
//     { title: 'Roles', href: '/roles', icon: Shield, permission: 'manage-roles' }, // Admin only
//     { title: 'Permissions', href: '/permissions', icon: KeyRound, permission: 'manage-roles' }, // Admin only
// ];


// const footerNavItems: FooterNavItem[] = [ // Renamed type to FooterNavItem
//     {
//         title: 'Repository',
//         href: 'https://github.com/laravel/react-starter-kit',
//         icon: Folder,
//     },
//     {
//         title: 'Documentation1',
//         href: 'https://laravel.com/docs/starter-kits#react',
//         icon: BookOpen,
//     },
// ];

// export function AppSidebar() {
//     // --- THIS IS THE FIX ---
//     // To temporarily fix the links, we will bypass the permission filtering
//     // and pass the complete list of navigation items directly.
//     // This ensures all links are rendered for debugging purposes.

//     return (
//         <Sidebar collapsible="icon" variant="inset">
//             <SidebarHeader>
//                 <SidebarMenu>
//                     <SidebarMenuItem>
//                         <SidebarMenuButton size="lg" asChild>
//                             {/* Changed href to a simple string, it's safer */}
//                             <Link href="/dashboard" prefetch> 
//                                 <AppLogo />
//                             </Link>
//                         </SidebarMenuButton>
//                     </SidebarMenuItem>
//                 </SidebarMenu>
//             </SidebarHeader>

//             <SidebarContent>
//                 {/* Pass the complete list of items to NavMain */}
//                 <NavMain items={mainNavItems} />
//             </SidebarContent>

//             <SidebarFooter>
//                 <NavFooter items={footerNavItems} className="mt-auto" />
//                 <NavUser />
//             </SidebarFooter>
//         </Sidebar>
//     );
// }










import { Link, usePage } from '@inertiajs/react';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { NavMain } from '@/components/nav-main';
import { NavFooter } from '@/components/nav-footer';
import { NavUser } from '@/components/nav-user';
import AppLogo from './app-logo';
import { LayoutGrid, Calculator, List, ShoppingCart, PackageSearch, Users, Contact, ClipboardList, Layers, Gem, Shield, KeyRound, Wallet } from 'lucide-react';
import { PageProps } from '@/types';
import { LucideIcon } from 'lucide-react';

interface NavItem {
    title: string;
    href: string;
    icon: LucideIcon;
    permission?: string; // Optional permission
}

const mainNavItems: NavItem[] = [
    { title: 'Dashboard', href: '/dashboard', icon: LayoutGrid },
    { title: 'Point of Sale', href: '/pos', icon: Calculator },
    { title: 'Sales History', href: '/sales', icon: List },
    { title: 'Purchases', href: '/purchases', icon: ShoppingCart, permission: 'view-purchases' },
    { title: 'Expenses', href: '/expenses', icon: Wallet, permission: 'manage-expenses' },
    { title: 'Products', href: '/products', icon: PackageSearch, permission: 'manage-products' },
    { title: 'Suppliers', href: '/suppliers', icon: Users, permission: 'manage-suppliers' },
    { title: 'Customers', href: '/customers', icon: Contact, permission: 'manage-customers' },
    { title: 'Glass Stock', href: '/glass-stock-types', icon: ClipboardList, permission: 'manage-glass-definitions' },
    { title: 'Glass Types', href: '/glass-types', icon: Layers, permission: 'manage-glass-definitions' },
    { title: 'Glass Grades', href: '/glass-grades', icon: Gem, permission: 'manage-glass-definitions' },
    { title: 'User Management', href: '/users', icon: Users, permission: 'manage-users' },
    { title: 'Roles', href: '/roles', icon: Shield, permission: 'manage-roles' },
    { title: 'Permissions', href: '/permissions', icon: KeyRound, permission: 'manage-roles' },
];

const footerNavItems = [
    { title: 'Repository', href: 'https://github.com/laravel/react-starter-kit', icon: LayoutGrid },
    { title: 'Documentation', href: 'https://laravel.com/docs/starter-kits#react', icon: LayoutGrid },
];

export function AppSidebar() {
    const { props } = usePage<PageProps>();

    // Get current user's permissions from Inertia props
    const permissions: string[] = props.auth?.permissions || [];

    // Filter sidebar links based on permissions
    const filteredNavItems = mainNavItems.filter(item => {
        // If no permission is required, always show
        if (!item.permission) return true;

        // Only show if user has the permission
        return permissions.includes(item.permission);
    });

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                {/* Only show filtered items */}
                <NavMain items={filteredNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
