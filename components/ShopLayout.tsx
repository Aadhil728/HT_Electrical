import MobileTabBar from "./MobileTabBar";
import PwaRegister from "./PwaRegister";
import StoreFooter from "./StoreFooter";
import StoreHeader from "./StoreHeader";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return <div className="store-app"><StoreHeader /><main>{children}</main><StoreFooter /><MobileTabBar /><PwaRegister /></div>;
}
