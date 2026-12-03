
export const KEYS={
  PRODUCTS: 'stockflow_products',
  ORDERS: 'stockflow_orders',
  ADJUSTMENTS: 'stockflow_adjustments',
  ACTIVITIES: 'stockflow_activities',
  THEME: 'stockflow_theme',
}

export function load(key, fallback=[]){
     try {
        const raw = localStorage.getItem(key)
        return raw ? JSON.parse(raw) : fallback
     } catch (err) {
        console.error(`Failed to read "${key}" from LocalStorage`, err);
        return fallback
     }
}


export function save(key, data){
     try {
        localStorage.setItem(key, JSON.stringify(data))
        return true
    } catch (err) {
        console.error(`Failed to write "${key}" to LocalStorage`, err) 
        return false 
    }
}

export function exists(key){
    return localStorage.getItem(key) !== null
}

