import ClassicHome from './classic/Home';
import GravityHome from './gravity/Home';

// Maps each design id in registry.js to the component that renders its home page.
// Used by the /designs/<id>/ preview pages.
export const DESIGN_COMPONENTS = {
  classic: ClassicHome,
  gravity: GravityHome,
};

export { designs, DEFAULT_DESIGN, isDesign, activeDesignId } from './registry';
