import { Link, useLocation } from "wouter";

const navigation = [
  { name: "Dashboard", href: "/", icon: "fas fa-home" },
  {
    section: "Sales",
    items: [
      { name: "Sales Invoice", href: "/sales-invoice", icon: "fas fa-file-invoice" },
      { name: "Sales Register", href: "/sales-register", icon: "fas fa-chart-line" },
      { name: "Sales Outstanding", href: "/sales-outstanding", icon: "fas fa-clock" },
    ],
  },
  {
    section: "Purchase", 
    items: [
      { name: "Purchase Entry", href: "/purchase-entry", icon: "fas fa-shopping-cart" },
      { name: "Purchase Register", href: "/purchase-register", icon: "fas fa-list" },
      { name: "Purchase Outstanding", href: "/purchase-outstanding", icon: "fas fa-exclamation-triangle" },
    ],
  },
  {
    section: "Inventory",
    items: [
      { name: "Yarn Stock", href: "/yarn-stock", icon: "fas fa-boxes" },
      { name: "Gray Stock", href: "/gray-stock", icon: "fas fa-industry" },
      { name: "Beam Stock", href: "/beam-stock", icon: "fas fa-circle" },
      { name: "Saree Stock", href: "/saree-stock", icon: "fas fa-tshirt" },
    ],
  },
  {
    section: "Management",
    items: [
      { name: "Customers", href: "/customers", icon: "fas fa-users" },
      { name: "Vendors", href: "/vendors", icon: "fas fa-truck" },
      { name: "Products", href: "/products", icon: "fas fa-tag" },
    ],
  },
  {
    section: "Reports",
    items: [
      { name: "Ledger Reports", href: "/ledger-reports", icon: "fas fa-book" },
      { name: "Bank/Cash", href: "/bank-cash", icon: "fas fa-university" },
      { name: "GP Register", href: "/gp-register", icon: "fas fa-handshake" },
    ],
  },
  {
    section: "Testing",
    items: [
      { name: "PDF Test", href: "/test-pdf", icon: "fas fa-file-pdf" },
    ],
  },
];

export default function Sidebar() {
  const [location] = useLocation();

  return (
    <aside className="w-64 bg-white shadow-sm border-r border-slate-200 overflow-y-auto">
      <nav className="mt-6 px-3">
        <div className="space-y-1">
          {navigation.map((item, index) => {
            if ("section" in item) {
              return (
                <div key={index} className="pt-4">
                  <h3 className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {item.section}
                  </h3>
                  <div className="mt-2 space-y-1">
                    {item.items?.map((subItem) => {
                      const isActive = location === subItem.href;
                      return (
                        <Link key={subItem.href} href={subItem.href}>
                          <a
                            className={`${
                              isActive
                                ? "bg-primary-50 border-r-2 border-primary-600 text-primary-700"
                                : "text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                            } group flex items-center px-3 py-2 text-sm font-medium rounded-l-lg`}
                          >
                            <i className={`${subItem.icon} mr-3 ${isActive ? "text-primary-500" : "text-slate-400"}`}></i>
                            {subItem.name}
                          </a>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            } else {
              const isActive = location === item.href;
              return (
                <Link key={item.href} href={item.href}>
                  <a
                    className={`${
                      isActive
                        ? "bg-primary-50 border-r-2 border-primary-600 text-primary-700"
                        : "text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                    } group flex items-center px-3 py-2 text-sm font-medium rounded-l-lg`}
                  >
                    <i className={`${item.icon} mr-3 ${isActive ? "text-primary-500" : "text-slate-400"}`}></i>
                    {item.name}
                  </a>
                </Link>
              );
            }
          })}
        </div>
      </nav>
    </aside>
  );
}
