"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    ScanSearch,
    SearchCheck,
    Share2,
    ImagePlus,
    Braces,
    Bot,
    FileCode2,
    FileText,
    AppWindow,
    Shapes,
    Tags,
    ArrowLeftRight,
    Hash,
    ShieldCheck,
    Scale,
} from "lucide-react";

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuBadge,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
} from "@/components/ui/sidebar";

type NavItem = {
    title: string;
    href: string;
    icon: React.ElementType;
    badge?: string;
};

const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
    {
        label: "Audit & Search",
        items: [
            {
                title: "Overview",
                href: "/",
                icon: LayoutDashboard,
            },
            {
                title: "Full-Site Crawler",
                href: "/audit",
                icon: ScanSearch,
                badge: "Core",
            },
            {
                title: "SERP Simulator",
                href: "/serp",
                icon: SearchCheck,
            },
        ],
    },
    {
        label: "Social & Assets",
        items: [
            {
                title: "Social Previews",
                href: "/social",
                icon: Share2,
            },
            {
                title: "OG Image Studio",
                href: "/og-studio",
                icon: ImagePlus,
            },
            {
                title: "Favicon & Icons",
                href: "/favicons",
                icon: Shapes,
            },
        ],
    },
    {
        label: "Technical & AI SEO",
        items: [
            {
                title: "JSON-LD Schema",
                href: "/schema",
                icon: Braces,
            },
            {
                title: "AI / llms.txt",
                href: "/llms-txt",
                icon: Bot,
                badge: "New",
            },
            {
                title: "Sitemap & Robots",
                href: "/sitemap-robots",
                icon: FileCode2,
            },
            {
                title: "PWA Manifest",
                href: "/manifest",
                icon: AppWindow,
            },
            {
                title: "IndexNow & Verify",
                href: "/indexing",
                icon: FileText,
            },
        ],
    },
    {
        label: "SEO Utilities",
        items: [
            {
                title: "Meta Tag Generator",
                href: "/meta-tags",
                icon: Tags,
            },
            {
                title: "Redirect Rules",
                href: "/redirects",
                icon: ArrowLeftRight,
            },
            {
                title: "Keyword & Slug Tool",
                href: "/keywords",
                icon: Hash,
            },
        ],
    },
];

const LEGAL_LINKS = [
    {
        title: "Privacy Policy",
        href: "/privacy.html",
        icon: ShieldCheck,
    },
    {
        title: "Terms of Service",
        href: "/terms_of_service.html",
        icon: Scale,
    },
];

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
    const pathname = usePathname();

    return (
        <Sidebar collapsible="icon" {...props}>
            {/* Brand Header */}
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg">
                            <Image
                                src={"/icon-512.png"}
                                alt="CWAD SEO Studio"
                                width={30}
                                height={30}
                            />
                            <Link href="/">
                                <div className="grid flex-1 text-left text-sm leading-tight">
                                    <span className="truncate font-semibold">
                                        CWAD SEO Studio
                                    </span>
                                    <span className="text-muted-foreground truncate text-xs">
                                        Meta · OG · Schema
                                    </span>
                                </div>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            {/* Main Feature Navigation */}
            <SidebarContent>
                {NAV_GROUPS.map((group) => (
                    <SidebarGroup key={group.label}>
                        <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
                        <SidebarGroupContent>
                            <SidebarMenu>
                                {group.items.map((item) => {
                                    const isActive =
                                        item.href === "/"
                                            ? pathname === "/"
                                            : pathname.startsWith(item.href);

                                    return (
                                        <SidebarMenuItem key={item.href}>
                                            <SidebarMenuButton
                                                isActive={isActive}
                                                tooltip={item.title}
                                            >
                                                <item.icon />
                                                <Link href={item.href}>
                                                    <span>{item.title}</span>
                                                </Link>
                                            </SidebarMenuButton>
                                            {item.badge && (
                                                <SidebarMenuBadge>
                                                    {item.badge}
                                                </SidebarMenuBadge>
                                            )}
                                        </SidebarMenuItem>
                                    );
                                })}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                ))}
            </SidebarContent>

            {/* Legal Footer */}
            <SidebarFooter className="flex gap-2">
                <SidebarMenu>
                    {LEGAL_LINKS.map((item) => (
                        <SidebarMenuItem key={item.href}>
                            <SidebarMenuButton tooltip={item.title} size="sm">
                                <item.icon />
                                <a href={item.href}>
                                    <span>{item.title}</span>
                                </a>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    ))}
                </SidebarMenu>
            </SidebarFooter>

            <SidebarRail />
        </Sidebar>
    );
}

export default AppSidebar;
