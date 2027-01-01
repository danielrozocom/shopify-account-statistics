// ==UserScript==
// @name         Shopify Account Order Statistics & Analytics
// @namespace    https://violentmonkey.github.io/
// NOTA: Subir siempre @version en cada cambio para que Violentmonkey detecte y permita actualizar el script.
// @version      2026.12.29.7
// @description  Muestra estadísticas, métricas y fechas exactas (con día de la semana) en las tarjetas de pedidos de Shopify. Refactor SOLID y HTML seguro.
// @author       Daniel Josue Rozo Vargas
// @match        https://shopify.com/*/account/orders*
// @grant        none
// @icon         https://cdn.shopify.com/static/shopify-favicon.png
// ==/UserScript==

(function () {
    'use strict';

    const SVG_ICONS = {
        boxes: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:inline-block;vertical-align:middle;margin-right:4px;"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>`,
        wallet: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:inline-block;vertical-align:middle;margin-right:4px;"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a1 1 0 0 0 1-1v-3"/><path d="M15 12h6v4h-6z"/></svg>`,
        receipt: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:inline-block;vertical-align:middle;margin-right:4px;"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M8 7h8"/><path d="M8 11h8"/><path d="M8 15h5"/></svg>`,
        piggy: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:inline-block;vertical-align:middle;margin-right:4px;"><path d="M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h3v-2h4v2h3v-3.5c1.7-1.2 2-2.7 2-4.5 0-2.5 0-4.5-2-4.5h-1"/><circle cx="7" cy="11" r="1"/></svg>`,
        chart: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:inline-block;vertical-align:middle;margin-right:4px;"><path d="m3 3 7 7 4-4 7 7"/><path d="M14 13h7v7"/></svg>`,
        check: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:inline-block;vertical-align:middle;margin-right:4px;"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>`,
        spin: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="shopify-spin-icon" style="display:inline-block;vertical-align:middle;margin-right:4px;"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>`,
        cloudDown: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:inline-block;vertical-align:middle;margin-right:4px;"><path d="M4 14.89 4.13 14c.48-3.32 3.32-6 6.87-6 2.56 0 4.83 1.39 6.06 3.44.22-.04.44-.06.67-.06 2.49 0 4.5 2.01 4.5 4.5 0 2.37-1.83 4.31-4.16 4.49"/><path d="m12 12v9"/><path d="m8 17 4 4 4-4"/></svg>`,
        refresh: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:inline-block;vertical-align:middle;margin-right:4px;"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>`,
        trash: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:inline-block;vertical-align:middle;margin-right:4px;"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>`,
        calendar: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:inline-block;vertical-align:middle;margin-right:4px;"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>`,
        tags: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:inline-block;vertical-align:middle;margin-right:4px;"><path d="M12 2H2v10l11.29 11.29a1 1 0 0 0 1.41 0l7.58-7.58a1 1 0 0 0 0-1.41L12 2Z"/><circle cx="7" cy="7" r="1.5"/></svg>`,
        tagInline: `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:inline-block;vertical-align:middle;margin-left:2px;margin-right:2px;"><path d="M12 2H2v10l11.29 11.29a1 1 0 0 0 1.41 0l7.58-7.58a1 1 0 0 0 0-1.41L12 2Z"/><circle cx="7" cy="7" r="1.5"/></svg>`,
        arrowUp: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:inline-block;vertical-align:middle;margin-right:4px;"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg>`,
        arrowDown: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:inline-block;vertical-align:middle;margin-right:4px;"><path d="M12 5v14"/><path d="m19 12-7 7-7-7"/></svg>`,
        alert: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:inline-block;vertical-align:middle;margin-right:4px;"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>`,
        stop: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:inline-block;vertical-align:middle;margin-right:4px;"><circle cx="12" cy="12" r="10"/><line x1="6" x2="18" y1="6" y2="18"/></svg>`,
        search: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:inline-block;vertical-align:middle;margin-right:4px;"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
        trophy: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:inline-block;vertical-align:middle;margin-right:4px;color:#d97706;"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>`,
        bag: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:inline-block;vertical-align:middle;margin-right:4px;"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><line x1="3" x2="21" y1="6" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
        note: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:inline-block;vertical-align:middle;margin-right:3px;"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/><line x1="10" x2="8" y1="9" y2="9"/></svg>`,
        card: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:inline-block;vertical-align:middle;margin-right:3px;"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>`,
        close: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`
    };


    const MONTHS_SHORT_ES = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV", "DIC"];
    const WEEKDAYS_ES = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
    const MONTH_MAP = Object.fromEntries(MONTHS_SHORT_ES.map((month, index) => [month, index]));
    const SafeHtml = {
        escape(value) {
            return String(value == null ? '' : value)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;');
        },
        safeUrl(url) {
            if (!url || typeof url !== 'string') return null;
            const trimmed = url.trim();
            return (/^(https?:)?\/\//i.test(trimmed) || trimmed.startsWith('/')) ? trimmed : null;
        },
        escapeUrl(url) {
            return SafeHtml.escape(SafeHtml.safeUrl(url) || '');
        }
    };
    const DateFormatter = {
        parse(dateStr) {
            if (!dateStr || typeof dateStr !== 'string') return null;
            const cleaned = dateStr.replace(/^(?:domingo|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado)\s+/i, '').trim();
            const isoDate = new Date(cleaned);
            if (!isNaN(isoDate.getTime())) return isoDate;
            const match = cleaned.match(/(\d{1,2})[\/\s]+([A-Za-z]{3})[\/\s]+(\d{4})/i);
            if (match) {
                const month = MONTH_MAP[match[2].toUpperCase()];
                if (month !== undefined) return new Date(parseInt(match[3], 10), month, parseInt(match[1], 10));
            }
            return null;
        },
        formatDateOnly(date) {
            if (!(date instanceof Date) || isNaN(date.getTime())) return '';
            const weekday = WEEKDAYS_ES[date.getDay()];
            const day = String(date.getDate()).padStart(2, '0');
            return `${weekday} ${day}/${MONTHS_SHORT_ES[date.getMonth()]}/${date.getFullYear()}`;
        },
        formatTime(date) {
            if (!(date instanceof Date) || isNaN(date.getTime())) return '';
            let hours = date.getHours();
            const minutes = String(date.getMinutes()).padStart(2, '0');
            const ampm = hours >= 12 ? 'p.m.' : 'a.m.';
            hours = hours % 12 || 12;
            return `${hours}:${minutes} ${ampm}`;
        },
        formatDateTime(date) {
            const datePart = this.formatDateOnly(date);
            return datePart ? `${datePart} - ${this.formatTime(date)}` : '';
        },
        formatOrderDate(isoString) {
            if (!isoString) return '';
            const date = new Date(isoString);
            return isNaN(date.getTime()) ? isoString : this.formatDateTime(date);
        },
        formatDateShort(dateStr) {
            if (!dateStr) return '';
            const d = this.parse(dateStr);
            return (!d || isNaN(d.getTime())) ? dateStr : this.formatDateOnly(d);
        }
    };

    // Registro de estrategias de filtrado (OCP: añadir un modo no modifica el servicio)
    const FilterStrategies = {
        date: {
            all: () => true,
            month: (orderDate, filter, now) => orderDate.getMonth() === now.getMonth() && orderDate.getFullYear() === now.getFullYear(),
            year: (orderDate, filter, now) => orderDate.getFullYear() === now.getFullYear(),
            custom: (orderDate, filter) => {
                if (filter.startDate) {
                    const start = new Date(filter.startDate + 'T00:00:00');
                    if (orderDate < start) return false;
                }
                if (filter.endDate) {
                    const end = new Date(filter.endDate + 'T23:59:59');
                    if (orderDate > end) return false;
                }
                return true;
            }
        },
        discount: {
            all: () => true,
            with_discount: (order) => !!(order.discountCode || (order.discountAmount && order.discountAmount > 0)),
            without_discount: (order) => !(order.discountCode || (order.discountAmount && order.discountAmount > 0))
        },
        matchesDiscount(order, mode) {
            const strategy = this.discount[mode];
            return strategy ? strategy(order) : order.discountCode === mode;
        }
    };
    const SortStrategies = {
        quantity: (a, b) => (b.quantity !== a.quantity ? b.quantity - a.quantity : b.totalSpent - a.totalSpent),
        spent: (a, b) => (b.totalSpent !== a.totalSpent ? b.totalSpent - a.totalSpent : b.quantity - a.quantity)
    };

    const AppState = {
        filter: { mode: 'all', discount: 'all', startDate: '', endDate: '' },
        sync: {
            isAutoLoadingAll: false,
            hasMorePagesDetected: false,
            isFullySynced: false,
            isSyncCancelled: false,
            userStoppedSync: false,
            isSyncingDetails: false,
            pendingSyncTotal: 0,
            pendingSyncCurrent: 0,
            pendingSyncOrderName: '',
            detailPageForcedRefresh: false,
            lastDashboardStateHash: '',
            nextRetryAt: 0
        },
        route: { path: '', detailMatch: null, isDetailPage: false, detailOrderId: null },
        auth: { token: null },
        updateRoute(path) {
            this.route.path = path;
            this.route.detailMatch = path.match(/\/orders\/(\d+)/i);
            this.route.isDetailPage = !!this.route.detailMatch;
            this.route.detailOrderId = this.route.detailMatch ? this.route.detailMatch[1] : null;
        },
        stopSync() {
            Object.assign(this.sync, {
                isSyncingDetails: false,
                isAutoLoadingAll: false,
                isSyncCancelled: true,
                userStoppedSync: true,
                pendingSyncTotal: 0,
                pendingSyncCurrent: 0,
                pendingSyncOrderName: '',
                lastDashboardStateHash: ''
            });
        },
        resumeSync() {
            this.sync.isSyncCancelled = false;
            this.sync.userStoppedSync = false;
            this.sync.nextRetryAt = 0;
        },
        resetFilters() {
            Object.assign(this.filter, { mode: 'all', discount: 'all', startDate: '', endDate: '' });
        }
    };
    AppState.updateRoute(window.location.pathname);

    const TRANSACTIONS_FRAGMENT = `
      transactions {
        id
        kind
        status
        type
        typeDetails { name }
        paymentIcon { altText }
        paymentDetails {
          ... on CardPaymentDetails { last4 cardBrand }
          ... on CustomGiftCardPaymentDetails { last4 }
          ... on LocalPaymentMethodsPaymentDetails { brand paymentDescriptor }
        }
      }`;

    const ORDER_DETAILS_QUERY = `query OrderDetails($orderId: ID!, $lineItemsFirst: Int! = 250) {
  order(id: $orderId) {
    id
    name
    processedAt
    note
    customAttributes { key value }
    currentTotalPrice: totalPrice { amount currencyCode }
    totalPriceBeforeDiscounts { amount currencyCode }
    totalSavings { amount currencyCode }
    discountApplications(first: 10) {
      nodes {
        targetType
        ... on AutomaticDiscountApplication { title }
        ... on DiscountCodeApplication { code }
        ... on ManualDiscountApplication { title }
      }
    }
    ${TRANSACTIONS_FRAGMENT}
    lineItems: lineItemContainers {
      ... on RemainingLineItemContainer {
        id
        lineItems(first: $lineItemsFirst) {
          nodes {
            id
            lineItem {
              id
              presentmentName
              title
              presentmentTitle
              variantTitle
              variantOptions { name value }
              quantity
              onlineStoreUrl
              currentTotalPrice: totalPriceWithDiscounts { amount currencyCode }
              totalPriceBeforeDiscounts: totalPriceBeforeDiscounts { amount currencyCode }
              discountAllocations {
                allocatedAmount { amount currencyCode }
                discountApplication {
                  ... on AutomaticDiscountApplication { title }
                  ... on DiscountCodeApplication { code }
                  ... on ManualDiscountApplication { title }
                }
              }
              discountInformation { title discountValue { amount currencyCode } }
              image { url altText }
            }
          }
        }
      }
    }
  }
}`;

    const LINE_ITEMS_QUERY = `query LineItems($orderId: ID!, $lineItemsFirst: Int! = 250) {
  order(id: $orderId) {
    id
    name
    note
    customAttributes { key value }
    ${TRANSACTIONS_FRAGMENT}
    lineItems: lineItemContainers {
      ... on RemainingLineItemContainer {
        id
        lineItems(first: $lineItemsFirst) {
          nodes {
            id
            lineItem {
              id
              presentmentName
              title
              presentmentTitle
              variantTitle
              variantOptions { name value }
              quantity
              onlineStoreUrl
              currentTotalPrice: totalPriceWithDiscounts { amount currencyCode }
              totalPriceBeforeDiscounts: totalPriceBeforeDiscounts { amount currencyCode }
              discountAllocations {
                allocatedAmount { amount currencyCode }
                discountApplication {
                  ... on AutomaticDiscountApplication { title }
                  ... on DiscountCodeApplication { code }
                  ... on ManualDiscountApplication { title }
                }
              }
              discountInformation { title discountValue { amount currencyCode } }
              image { url altText }
            }
          }
        }
      }
    }
  }
}`;

    function createApp({ localStore = window.localStorage, sessionStore = window.sessionStorage, http = null } = {}) {
    // Puerto: OrderRepository (getAll, save, clearOrders, clearDetails, sync progress)
    class LocalStorageOrderRepository {
        constructor(localStore = window.localStorage, sessionStore = window.sessionStorage) {
            this.localStore = localStore;
            this.sessionStore = sessionStore;
            this.ordersKey = 'shopify_orders_database';
            this.progressKey = 'shopify_sync_progress';
        }
        getAll() {
            try {
                const data = this.localStore.getItem(this.ordersKey);
                if (!data) return {};
                const parsed = JSON.parse(data);
                const cleaned = {};
                for (const key in parsed) {
                    if (!key) continue;
                    let cleanKey = key.trim();
                    if (!cleanKey.startsWith('#') && (cleanKey.startsWith('CJ') || /^\d+$/.test(cleanKey))) cleanKey = `#${cleanKey}`;
                    const item = parsed[key];
                    const isObj = typeof item === 'object' && item !== null;
                    const price = isObj ? parseFloat(item.price) : parseFloat(item);
                    const priceBeforeDiscounts = isObj ? parseFloat(item.priceBeforeDiscounts || 0) : null;
                    const discountAmount = isObj ? parseFloat(item.discountAmount || 0) : 0;
                    const date = isObj ? item.date : null;
                    const discountCode = isObj ? item.discountCode : null;
                    const discountType = isObj ? (item.discountType || null) : null;
                    const paymentMethod = isObj ? (OrderExtractor.cleanPaymentMethodLabel(item.paymentMethod) || null) : null;
                    const note = isObj ? item.note : null;
                    const items = isObj ? item.items : null;
                    const gid = isObj ? item.gid : null;
                    const detailFetched = isObj ? (item.detailFetched || false) : false;
                    const verifiedNoDiscount = isObj ? (item.verifiedNoDiscount || false) : false;
                    const syncAttempts = isObj ? (item.syncAttempts || 0) : 0;
                    if (!isNaN(price)) {
                        if (!cleaned[cleanKey]) {
                            cleaned[cleanKey] = { price, priceBeforeDiscounts, discountAmount, date, discountCode, discountType, paymentMethod, note, items, gid, detailFetched, verifiedNoDiscount, syncAttempts };
                        } else {
                            if (!cleaned[cleanKey].date && date) cleaned[cleanKey].date = date;
                            if (!cleaned[cleanKey].discountCode && discountCode) cleaned[cleanKey].discountCode = discountCode;
                            if (!cleaned[cleanKey].discountType && discountType) cleaned[cleanKey].discountType = discountType;
                            if (!cleaned[cleanKey].priceBeforeDiscounts && priceBeforeDiscounts) cleaned[cleanKey].priceBeforeDiscounts = priceBeforeDiscounts;
                            if (!cleaned[cleanKey].discountAmount && discountAmount) cleaned[cleanKey].discountAmount = discountAmount;
                            if (!cleaned[cleanKey].paymentMethod && paymentMethod) cleaned[cleanKey].paymentMethod = paymentMethod;
                            if (!cleaned[cleanKey].note && note) cleaned[cleanKey].note = note;
                            if (!cleaned[cleanKey].items && items) cleaned[cleanKey].items = items;
                            if (!cleaned[cleanKey].gid && gid) cleaned[cleanKey].gid = gid;
                            if (detailFetched) cleaned[cleanKey].detailFetched = true;
                            if (verifiedNoDiscount) cleaned[cleanKey].verifiedNoDiscount = true;
                        }
                    }
                }
                return cleaned;
            } catch (e) { return {}; }
        }
        save(ordersMap) {
            try { this.localStore.setItem(this.ordersKey, JSON.stringify(ordersMap)); } catch (e) { }
        }
        clearOrders() {
            try { this.localStore.removeItem(this.ordersKey); } catch (e) { }
        }
        clearDetails() {
            const orders = this.getAll();
            for (const k in orders) {
                if (!orders[k]) continue;
                delete orders[k].paymentMethod;
                delete orders[k].note;
                delete orders[k].items;
                delete orders[k].discountCode;
                delete orders[k].discountType;
                delete orders[k].priceBeforeDiscounts;
                orders[k].discountAmount = 0;
                orders[k].detailFetched = false;
                orders[k].verifiedNoDiscount = false;
                orders[k].syncAttempts = 0;
            }
            this.save(orders);
        }
        saveSyncProgress(syncState) {
            try {
                this.localStore.setItem(this.progressKey, JSON.stringify({
                    total: syncState.pendingSyncTotal,
                    current: syncState.pendingSyncCurrent,
                    orderName: syncState.pendingSyncOrderName,
                    timestamp: Date.now()
                }));
            } catch (e) { }
        }
        clearSyncProgress() {
            try { this.localStore.removeItem(this.progressKey); } catch (e) { }
        }
        hasInterruptedSync() {
            try { return !!this.localStore.getItem(this.progressKey); } catch (e) { return false; }
        }
        getSessionItem(key) { try { return this.sessionStore.getItem(key); } catch (e) { return null; } }
        setSessionItem(key, val) { try { this.sessionStore.setItem(key, val); } catch (e) { } }
        getLocalItem(key) { try { return this.localStore.getItem(key); } catch (e) { return null; } }
        getLocalLength() { try { return this.localStore.length; } catch (e) { return 0; } }
        getLocalKey(i) { try { return this.localStore.key(i); } catch (e) { return null; } }
        getSessionLength() { try { return this.sessionStore.length; } catch (e) { return 0; } }
        getSessionKey(i) { try { return this.sessionStore.key(i); } catch (e) { return null; } }
    }

    // Puerto: AuthTokenStore (getToken, capture, clear)
    class AuthTokenService {
        constructor(repository) { this.repository = repository; }
        getToken() {
            if (AppState.auth.token) return AppState.auth.token;
            try {
                const stored = this.repository.getSessionItem('shopify_auth_token') || this.repository.getLocalItem('shopify_auth_token');
                if (stored) { AppState.auth.token = stored; return stored; }
                const pattern = /(shcat_[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+)/;
                for (let i = 0; i < this.repository.getSessionLength(); i++) {
                    const val = this.repository.getSessionItem(this.repository.getSessionKey(i));
                    const match = val && val.match(pattern);
                    if (match) { this.setToken(match[1]); return match[1]; }
                }
                for (let i = 0; i < this.repository.getLocalLength(); i++) {
                    const val = this.repository.getLocalItem(this.repository.getLocalKey(i));
                    const match = val && val.match(pattern);
                    if (match) { this.setToken(match[1]); return match[1]; }
                }
            } catch (e) { }
            return null;
        }
        setToken(token) {
            if (!token || AppState.auth.token === token) return;
            AppState.auth.token = token;
            this.repository.setSessionItem('shopify_auth_token', token);
            Logger.logAnalytics('🔑 Token Authorization shcat_ capturado:', token.substring(0, 30) + '...');
        }
        capture(headers) {
            if (!headers) return;
            try {
                if (typeof Headers !== 'undefined' && headers instanceof Headers) {
                    const auth = headers.get('authorization') || headers.get('Authorization');
                    if (auth && auth.includes('shcat_')) this.setToken(auth);
                } else if (typeof headers === 'object') {
                    for (const key in headers) {
                        if (key.toLowerCase() === 'authorization' && typeof headers[key] === 'string' && headers[key].includes('shcat_')) {
                            this.setToken(headers[key]);
                            break;
                        }
                    }
                }
            } catch (e) { }
        }
        clear() {
            AppState.auth.token = null;
            try {
                this.repository.sessionStore.removeItem('shopify_auth_token');
                this.repository.localStore.removeItem('shopify_auth_token');
            } catch (e) { }
        }
    }

    // Puerto: HttpGateway (getTargetWindow, fetch, getApiBaseUrl, getOrderUrl)
    class BrowserHttpGateway {
        getTargetWindow() { return typeof unsafeWindow !== 'undefined' ? unsafeWindow : window; }
        async fetch(url, options) { return this.getTargetWindow().fetch(url, options); }
        getApiBaseUrl() { return window.location.origin + window.location.pathname.split('/account')[0]; }
        getOrderUrl(gid) {
            if (!gid) return null;
            const numericId = String(gid).replace('gid://shopify/Order/', '').trim();
            return numericId ? `${this.getApiBaseUrl()}/account/orders/${numericId}` : null;
        }
    }

        const deps = {
            repository: new LocalStorageOrderRepository(localStore, sessionStore),
            auth: null,
            http: http || new BrowserHttpGateway()
        };
        deps.auth = new AuthTokenService(deps.repository);

    const Logger = {
    logAnalytics(msg, ...args) {
        console.log(`%c[Shopify Analytics] ${msg}`, 'color: #9333ea; font-weight: bold;', ...args);
    }

    };

    const StyleInjector = {
    injectSpinStyles() {
        if (!document.getElementById('shopify-spin-style') && document.head) {
            const style = document.createElement('style');
            style.id = 'shopify-spin-style';
            style.textContent = `
                @keyframes shopifySpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                .shopify-spin-icon { animation: shopifySpin 0.9s linear infinite; }
                @keyframes shopifyPulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.55; } }
                #shopify-top-analytics-panel button,
                #shopify-nav-floating-container button,
                #shopify-stat-card-topprod,
                #shopify-stat-card-topprod * {
                    -webkit-user-select: none !important;
                    user-select: none !important;
                    -webkit-tap-highlight-color: transparent !important;
                }
                #shopify-top-analytics-panel button {
                    appearance: none !important;
                    -webkit-appearance: none !important;
                    box-sizing: border-box !important;
                    font-family: inherit !important;
                    line-height: 1.25 !important;
                    white-space: nowrap !important;
                    flex-shrink: 0 !important;
                    cursor: pointer !important;
                    -webkit-text-fill-color: currentColor !important;
                    transition: background-color 0.15s ease, border-color 0.15s ease, opacity 0.15s ease, transform 0.1s ease !important;
                }
                #shopify-top-analytics-panel button:hover {
                    opacity: 0.9;
                }
                #shopify-top-analytics-panel button:active {
                    transform: scale(0.98);
                }
                #shopify-stat-card-topprod {
                    cursor: pointer;
                }
                @media (max-width: 640px) {
                    #shopify-top-analytics-panel {
                        padding: 12px 10px !important;
                        gap: 10px !important;
                        margin: 8px auto 16px !important;
                        max-width: 100% !important;
                        width: 100% !important;
                        box-sizing: border-box !important;
                    }
                    #shopify-panel-stats {
                        display: grid !important;
                        grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
                        gap: 8px !important;
                    }
                    #shopify-panel-stats > div {
                        min-width: 0 !important;
                        max-width: 100% !important;
                        box-sizing: border-box !important;
                    }
                    #shopify-stat-card-total {
                        grid-column: 1 / -1 !important;
                        order: 1 !important;
                        padding: 10px 12px !important;
                    }
                    #shopify-stat-total {
                        font-size: 22px !important;
                    }
                    #shopify-stat-card-orders {
                        order: 2 !important;
                    }
                    #shopify-stat-card-avg {
                        order: 3 !important;
                    }
                    #shopify-stat-card-gross {
                        order: 4 !important;
                    }
                    #shopify-stat-card-savings {
                        order: 5 !important;
                    }
                    #shopify-stat-card-topprod {
                        grid-column: 1 / -1;
                        order: 6 !important;
                    }
                    #shopify-panel-filters {
                        flex-direction: column !important;
                        align-items: stretch !important;
                        gap: 10px !important;
                    }
                    #shopify-panel-filters > div {
                        display: flex !important;
                        flex-wrap: wrap !important;
                        justify-content: stretch !important;
                        gap: 8px !important;
                        width: 100% !important;
                    }
                    #shopify-top-analytics-panel button,
                    #shopify-stat-badge {
                        flex: 1 1 calc(50% - 8px) !important;
                        min-width: 0 !important;
                        max-width: 100% !important;
                        box-sizing: border-box !important;
                        white-space: normal !important;
                        justify-content: center !important;
                        text-align: center !important;
                        overflow-wrap: anywhere;
                    }
                    #shopify-stat-badge {
                        flex-basis: 100% !important;
                    }
                    #shopify-filter-mode-select,
                    #shopify-filter-discount-select,
                    #shopify-date-start,
                    #shopify-date-end {
                        max-width: 100% !important;
                        min-width: 0 !important;
                        box-sizing: border-box !important;
                    }
                    #shopify-custom-date-container {
                        flex-wrap: wrap !important;
                    }
                    #shopify-nav-floating-container {
                        display: none !important;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }
    };

    const CurrencyFormatter = {
    format(amount) {
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP',
            minimumFractionDigits: 2
        }).format(amount);
    }

    // Única fuente de verdad para meses y días de la semana en español
    };

    const TextUtils = {
    slugify(title) {
        if (!title || typeof title !== 'string') return '';
        return title
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^\w\s-]/g, '')
            .trim()
            .replace(/\s+/g, '-');
    }

    };

    const NetworkUtils = {
    async parseResponseSafely(resp) {
        if (!resp) return null;
        try {
            const text = await resp.text();
            if (!text || text.trim().length === 0) return null;

            if (text.trim().startsWith('{') || text.trim().startsWith('[')) {
                try {
                    return JSON.parse(text);
                } catch (e) { }
            }

            const remixMatch = text.match(/window\.__remixContext\s*=\s*(\{.*?\});\s*<\/script>/s);
            if (remixMatch) {
                try {
                    return JSON.parse(remixMatch[1]);
                } catch (e) { }
            }

            const scriptJsonMatches = [...text.matchAll(/<script[^>]*type="application\/json"[^>]*>(.*?)<\/script>/gs)];
            for (const m of scriptJsonMatches) {
                try {
                    const json = JSON.parse(m[1]);
                    if (json && typeof json === 'object') return json;
                } catch (e) { }
            }
        } catch (err) { }
        return null;
    }

    };

    // Override opcional por tienda (id de la ruta) o dominio si la detección
    // automática no coincide con el color de marca del sitio.
    // Ejemplo: { '28088336470': '#CEA1DB', 'shopify.com': '#CEA1DB' }
    const SITE_ACCENT_OVERRIDES = {};

    const ColorContrast = {
        parse(color) {
            if (!color || typeof color !== 'string') return null;
            const rgb = color.trim().match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i);
            if (rgb) {
                const alpha = rgb[4] === undefined ? 1 : Math.min(1, Math.max(0, parseFloat(rgb[4])));
                return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3]), alpha];
            }
            const hex = color.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
            if (hex) {
                let value = hex[1];
                if (value.length === 3) value = value.split('').map(ch => ch + ch).join('');
                return [
                    parseInt(value.slice(0, 2), 16),
                    parseInt(value.slice(2, 4), 16),
                    parseInt(value.slice(4, 6), 16),
                    1
                ];
            }
            return null;
        },
        contrastWithWhite(color) {
            const parsed = this.parse(color);
            if (!parsed) return 0;
            const [r, g, b, alpha] = parsed;
            const weights = [0.2126, 0.7152, 0.0722];
            const luminance = [r, g, b].reduce((sum, channel, index) => {
                const blended = (channel * alpha + 255 * (1 - alpha)) / 255;
                const linear = blended <= 0.03928 ? blended / 12.92 : Math.pow((blended + 0.055) / 1.055, 2.4);
                return sum + weights[index] * linear;
            }, 0);
            return 1.05 / (luminance + 0.05);
        },
        isReadableOnWhite(color) {
            return this.contrastWithWhite(color) >= 4.5;
        },
        darkenToReadable(color, minContrast = 4.5) {
            const parsed = this.parse(color);
            if (!parsed) return 'rgb(0, 0, 0)';
            let [r, g, b, alpha] = parsed;
            if (alpha < 1) {
                r = r * alpha + 255 * (1 - alpha);
                g = g * alpha + 255 * (1 - alpha);
                b = b * alpha + 255 * (1 - alpha);
            }
            let factor = 1;
            while (factor > 0 && this.contrastWithWhite(`rgb(${r * factor}, ${g * factor}, ${b * factor})`) < minContrast) {
                factor -= 0.02;
            }
            return `rgb(${Math.round(r * factor)}, ${Math.round(g * factor)}, ${Math.round(b * factor)})`;
        },
        tint(color, amount) {
            const parsed = this.parse(color);
            if (!parsed) return 'rgb(245, 245, 245)';
            const [r, g, b, alpha] = parsed;
            const blend = channel => {
                const opaque = channel * alpha + 255 * (1 - alpha);
                return Math.round(opaque + (255 - opaque) * amount);
            };
            return `rgb(${blend(r)}, ${blend(g)}, ${blend(b)})`;
        }
    };

    const DomQuery = {
    getBrandColor() {
        const storeId = window.location.pathname.split('/').filter(Boolean)[0] || '';
        const override = SITE_ACCENT_OVERRIDES[storeId] || SITE_ACCENT_OVERRIDES[window.location.hostname];
        if (override && ColorContrast.parse(override)) return override;

        // Extraer el color de marca real de la tienda: Shopify replica el acento
        // (variables --swn0j*) en los elementos nativos, así que el color
        // cromático más frecuente fuera del panel es el color de la página.
        const counts = new Map();
        const elements = document.querySelectorAll('body *');
        const limit = Math.min(elements.length, 3000);
        for (let i = 0; i < limit; i++) {
            const el = elements[i];
            if (el.closest('[id^="shopify-"], [class*="shopify-"]')) continue;
            const style = window.getComputedStyle(el);
            for (const color of [style.color, style.backgroundColor]) {
                const parsed = ColorContrast.parse(color);
                if (!parsed || parsed[3] < 0.9) continue;
                const [r, g, b] = parsed;
                if (Math.max(r, g, b) - Math.min(r, g, b) < 35) continue;
                if (r > 235 && g > 235 && b > 235) continue;
                const key = `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
                counts.set(key, (counts.get(key) || 0) + 1);
            }
        }
        let best = null;
        for (const [color, count] of counts) {
            if (!best || count > best.count) best = { color, count };
        }
        if (best && best.count >= 3) return best.color;

        const brandButton = document.querySelector('a._1m2hr9gi, button[class*="_1m2hr9"]');
        if (brandButton) {
            const color = window.getComputedStyle(brandButton).color;
            if (ColorContrast.parse(color)) return color;
        }
        return ColorContrast.darkenToReadable(window.getComputedStyle(document.body).color || 'rgb(0, 0, 0)');
    },

    getPaginationButton() {
        const candidates = document.querySelectorAll('button, a');
        for (const btn of candidates) {
            // Ignorar botones o enlaces deshabilitados
            if (btn.disabled || btn.getAttribute('disabled') !== null || btn.getAttribute('aria-disabled') === 'true' || btn.classList.contains('disabled')) {
                continue;
            }
            const text = (btn.textContent || '').toLowerCase().trim();
            if (text.includes('cargar más') || text.includes('ver más') || text.includes('mostrar más') || text.includes('show more') || text.includes('load more') || text.includes('siguiente')) {
                return btn;
            }
            const label = ((btn.getAttribute('aria-label') || '') + ' ' + (btn.getAttribute('title') || '')).toLowerCase();
            if (label.includes('cargar más') || label.includes('ver más') || label.includes('mostrar más') || label.includes('show more') || label.includes('load more') || label.includes('siguiente')) {
                return btn;
            }
        }
        return null;
    },

    attachPanelToDOM(panel) {
        const orderListSection = document.querySelector('[data-inspector-id="orderListSection"]');
        const articleParent = document.querySelector('article')?.parentNode;
        const mainEl = document.querySelector('main');
        const targetSection = orderListSection || articleParent || mainEl;

        if (targetSection && document.body.contains(targetSection)) {
            const computed = window.getComputedStyle(targetSection);
            const isGridOrRowFlex = computed.display.includes('grid') ||
                (computed.display.includes('flex') && computed.flexDirection !== 'column');

            // Si el contenedor es un grid o flex horizontal (o es <main>), insertar antes para no romper columnas
            if ((isGridOrRowFlex || targetSection === mainEl) && targetSection.parentNode) {
                if (panel.parentNode !== targetSection.parentNode || panel.nextSibling !== targetSection) {
                    targetSection.parentNode.insertBefore(panel, targetSection);
                }
                return;
            }

            if (panel.parentNode !== targetSection || panel !== targetSection.firstChild) {
                targetSection.insertBefore(panel, targetSection.firstChild);
            }
            return;
        }

        if (!document.body.contains(panel)) {
            document.body.insertBefore(panel, document.body.firstChild);
        }
    },

    extractOrderIdFromArticle(article) {
        if (!article) return null;

        const ariaLabel = article.getAttribute('aria-labelledby') || article.querySelector('h2')?.id || '';
        let match = ariaLabel.match(/(#(?:CJ|[A-Za-z]{2,})[A-Za-z0-9\-_]+)/i);
        if (match) return match[1].trim();

        const textContent = article.textContent || '';
        match = textContent.match(/(#(?:CJ|[A-Za-z]{2,})[A-Za-z0-9\-_]+)/i);
        if (match) return match[1].trim();

        match = textContent.match(/#(?![\d]{1,3}\s)[A-Za-z0-9\-_]{4,}/);
        if (match) return match[0].trim();

        return null;
    },

    extractGidFromArticle(article) {
        if (!article) return null;
        const htmlText = article.innerHTML || '';
        const match = htmlText.match(/\/orders\/([0-9]+)/);
        if (match) {
            return `gid://shopify/Order/${match[1]}`;
        }
        return null;
    },

    findNativeDateElement() {
        const candidates = document.querySelectorAll('span, p, div, small, h1, h2, h3, li, strong, td');
        for (const el of candidates) {
            if (el.children.length === 0) {
                const t = (el.textContent || '').trim();
                const isNativeDate = /Fecha de confirmación/i.test(t) ||
                    /^\d{1,2}\s+de\s+[a-záéíóú]+\s+(?:a\s+las|del)\s+\d{1,2}:\d{2}/i.test(t);
                if (isNativeDate && t.length < 80) return el;
            }
        }
        return null;
    },

    findPaymentTargetCard() {
        let card = document.querySelector('._1fragempp._1fragemrs._1fragemo6._1fragemtl._1fragem5u._1fragemws');
        if (!card) {
            const h3s = Array.from(document.querySelectorAll('h3'));
            const heading = h3s.find(h => /Artículos del pedido/i.test(h.textContent || ''));
            if (heading) {
                card = heading.closest('div[class*="_1fragem"]');
            }
        }
        if (!card) {
            const dl = document.querySelector('dl[aria-label="Detalles del pedido"]');
            if (dl) {
                card = dl.closest('div[class*="_1fragem"]') || dl.parentElement;
            }
        }
        return card;
    }

    };

    const DomScanner = {
    scanDOMOrders() {
        let uniqueOrders = deps.repository.getAll();
        let newFound = false;

        const articles = document.querySelectorAll('article');
        articles.forEach(article => {
            const orderId = DomQuery.extractOrderIdFromArticle(article);
            const gid = DomQuery.extractGidFromArticle(article);
            const textContent = article.textContent || "";
            const priceMatch = textContent.match(/\$\s*([\d\.,]+)\s*COP/) || textContent.match(/([\d\.,]+)\s*COP/);

            const timeEl = article.querySelector('time');
            let extractedDate = null;
            if (timeEl) {
                extractedDate = timeEl.getAttribute('datetime') || timeEl.textContent;
            }

            if (orderId && priceMatch) {
                let cleanNumStr = priceMatch[1].replace(/\./g, '').replace(',', '.');
                let price = parseFloat(cleanNumStr);

                if (!isNaN(price)) {
                    if (!uniqueOrders[orderId]) {
                        uniqueOrders[orderId] = { price: price, date: extractedDate, gid: gid, detailFetched: false };
                        newFound = true;
                    } else {
                        if (!uniqueOrders[orderId].gid && gid) {
                            uniqueOrders[orderId].gid = gid;
                            newFound = true;
                        }
                        if (!uniqueOrders[orderId].date && extractedDate) {
                            uniqueOrders[orderId].date = extractedDate;
                            newFound = true;
                        }
                    }
                }
            }
        });

        if (newFound) {
            deps.repository.save(uniqueOrders);
        }

        return uniqueOrders;
    }

    };

    const OrderExtractor = {
    formatDiscountApp(app) {
        if (!app || typeof app !== 'object') return null;
        const code = app.code;
        const title = app.title || app.description || app.name;

        if (code && typeof code === 'string') {
            return code.trim();
        }
        if (title && typeof title === 'string') {
            return title.trim();
        }
        return null;
    },

    findDeepDiscountCode(obj) {
        if (!obj || typeof obj !== 'object') return null;

        if (obj.discountApplication) {
            const res = OrderExtractor.formatDiscountApp(obj.discountApplication);
            if (res) return res;
        }

        const apps = obj.discountApplications?.nodes || obj.discountApplications || obj.allOrderLevelAppliedDiscounts || obj.discountInformation;
        if (Array.isArray(apps) && apps.length > 0) {
            for (const app of apps) {
                const res = OrderExtractor.formatDiscountApp(app);
                if (res) return res;
            }
        }

        if (obj.discountCode) {
            return typeof obj.discountCode === 'string' ? obj.discountCode.trim() : OrderExtractor.formatDiscountApp(obj.discountCode);
        }

        if (Array.isArray(obj)) {
            for (const item of obj) {
                const res = OrderExtractor.findDeepDiscountCode(item);
                if (res) return res;
            }
        } else {
            for (const k in obj) {
                if (typeof obj[k] === 'object') {
                    const res = OrderExtractor.findDeepDiscountCode(obj[k]);
                    if (res) return res;
                }
            }
        }
        return null;
    },

    findDeepDiscountType(obj) {
        if (!obj || typeof obj !== 'object') return null;
        const typeName = obj.__typename || obj.discountApplicationType || obj.targetType || '';
        if (typeName) {
            const t = String(typeName).toLowerCase();
            if (t.includes('manual')) return 'manual';
            if (t.includes('automatic')) return 'automatic';
            if (t.includes('code')) return 'code';
        }
        if (obj.discountApplication) {
            const res = OrderExtractor.findDeepDiscountType(obj.discountApplication);
            if (res) return res;
        }
        const apps = obj.discountApplications?.nodes || obj.discountApplications || obj.allOrderLevelAppliedDiscounts || obj.discountInformation;
        if (Array.isArray(apps)) {
            for (const app of apps) {
                const res = OrderExtractor.findDeepDiscountType(app);
                if (res) return res;
            }
        }
        if (Array.isArray(obj)) {
            for (const item of obj) {
                const res = OrderExtractor.findDeepDiscountType(item);
                if (res) return res;
            }
        } else {
            for (const k in obj) {
                if (typeof obj[k] === 'object') {
                    const res = OrderExtractor.findDeepDiscountType(obj[k]);
                    if (res) return res;
                }
            }
        }
        return null;
    },

    findOrderNode(obj) {
        if (!obj || typeof obj !== 'object') return null;
        if (!Array.isArray(obj)) {
            const looksOrder = (typeof obj.name === 'string' && obj.name.startsWith('#')) ||
                (typeof obj.id === 'string' && obj.id.startsWith('gid://shopify/Order/')) ||
                (obj.totalPrice && (obj.processedAt || obj.createdAt));
            if (looksOrder) return obj;
        }
        if (Array.isArray(obj)) {
            for (const item of obj) {
                const found = OrderExtractor.findOrderNode(item);
                if (found) return found;
            }
        } else {
            for (const k in obj) {
                if (obj[k] && typeof obj[k] === 'object') {
                    const found = OrderExtractor.findOrderNode(obj[k]);
                    if (found) return found;
                }
            }
        }
        return null;
    },

    findDeepDiscountAmount(obj) {
        // Se evalúa únicamente el nodo de la orden: recorrer todo el response duplicaba
        // el mismo descuento presente en totalSavings, discountAllocations y línea de ítems.
        const order = OrderExtractor.findOrderNode(obj) || obj;
        if (!order || typeof order !== 'object') return 0;
        const toAmount = value => {
            if (value == null) return 0;
            const raw = (typeof value === 'object')
                ? (value.amount ?? value.allocatedAmount?.amount ?? value.discountValue?.amount)
                : value;
            const n = parseFloat(raw);
            return isNaN(n) ? 0 : n;
        };

        // 1) Ahorro total reportado por Shopify (ítems + orden + envío)
        if (order.totalSavings && toAmount(order.totalSavings) > 0) return toAmount(order.totalSavings);

        // 2) Diferencia entre precio bruto y precio pagado
        const gross = toAmount(order.totalPriceBeforeDiscounts || order.subtotalBeforeDiscounts);
        const paid = toAmount(order.totalPrice || order.currentTotalPrice);
        if (gross > 0 && gross > paid) return gross - paid;

        // 3) Fuentes alternativas de la misma promoción: se toma la mayor, nunca se suman entre sí
        const sources = [
            Array.isArray(order.discountAllocations)
                ? order.discountAllocations.reduce((s, da) => s + toAmount(da.allocatedAmount), 0) : 0,
            Array.isArray(order.allOrderLevelAppliedDiscounts)
                ? order.allOrderLevelAppliedDiscounts.reduce((s, da) => s + toAmount(da.discountValue), 0) : 0,
            Array.isArray(order.discountInformation)
                ? order.discountInformation.reduce((s, di) => s + toAmount(di.discountValue), 0) : 0,
            Array.isArray(order.discountApplications?.nodes)
                ? order.discountApplications.nodes.reduce((s, da) => s + toAmount(da.amount ?? da.discountValue), 0) : 0
        ].filter(v => v > 0);
        if (sources.length > 0) return Math.max(...sources);

        // 4) Suma de ahorros por línea de ítem solo si no existe agregado a nivel de orden
        const items = order.lineItems?.nodes || order.lineItems || [];
        let itemSum = 0;
        for (const wrapper of (Array.isArray(items) ? items : [])) {
            const it = wrapper.lineItem || wrapper;
            const before = toAmount(it.totalPriceBeforeDiscounts || it.priceBeforeDiscounts || it.originalPrice);
            const now = toAmount(it.currentTotalPrice || it.totalPriceWithDiscounts || it.price || it.totalPrice);
            if (before > now) itemSum += (before - now);
            else if (Array.isArray(it.discountAllocations)) {
                itemSum += it.discountAllocations.reduce((s, da) => s + toAmount(da.allocatedAmount), 0);
            }
        }
        return itemSum;
    },

    extractLineItemsFromObj(node) {
        const items = [];
        function walk(obj) {
            if (!obj || typeof obj !== 'object') return;
            if (Array.isArray(obj)) {
                obj.forEach(walk);
                return;
            }
            if (obj.lineItem && typeof obj.lineItem === 'object') {
                const item = obj.lineItem;
                const title = item.title || item.presentmentName || item.presentmentTitle || item.name;
                const quantity = item.quantity !== undefined ? parseInt(item.quantity, 10) : 1;
                const price = item.currentTotalPrice?.amount || item.price?.amount || item.totalPriceWithDiscounts?.amount || 0;
                const priceBefore = item.totalPriceBeforeDiscounts?.amount || item.priceBeforeDiscounts?.amount || item.originalPrice?.amount || price;
                const imgUrl = item.image?.url || null;
                const prodUrl = item.onlineStoreUrl || item.url || item.product?.onlineStoreUrl || (item.product?.handle ? `/products/${item.product.handle}` : null) || (item.variant?.product?.handle ? `/products/${item.variant.product.handle}` : null) || null;

                let vTitle = item.variantTitle || item.variant_title || item.variant?.title;
                if (!vTitle && Array.isArray(item.variantOptions) && item.variantOptions.length > 0) {
                    vTitle = item.variantOptions.map(o => typeof o === 'object' ? (o.value || o.name) : o).filter(Boolean).join(' / ');
                }
                if (!vTitle && Array.isArray(item.variant_options) && item.variant_options.length > 0) {
                    vTitle = item.variant_options.map(o => typeof o === 'object' ? (o.value || o.name) : o).filter(Boolean).join(' / ');
                }
                const cleanVariant = (vTitle && typeof vTitle === 'string' && vTitle.toLowerCase() !== 'default title') ? vTitle.trim() : null;

                if (title && typeof title === 'string') {
                    const priceNum = !isNaN(parseFloat(price)) ? parseFloat(price) : 0;
                    const priceBeforeNum = !isNaN(parseFloat(priceBefore)) ? parseFloat(priceBefore) : priceNum;
                    const itemDiscount = Math.max(0, priceBeforeNum - priceNum);
                    items.push({
                        title: title.trim(),
                        variantTitle: cleanVariant,
                        quantity: !isNaN(quantity) ? quantity : 1,
                        price: priceNum,
                        priceBefore: priceBeforeNum,
                        discountAmount: itemDiscount,
                        imageUrl: imgUrl,
                        url: prodUrl
                    });
                }
            }
            for (const k in obj) {
                if (obj[k] && typeof obj[k] === 'object') walk(obj[k]);
            }
        }
        walk(node);
        return items;
    },

    cleanPaymentMethodLabel(value) {
        if (!value) return null;
        const v = String(value).trim();
        if (!v) return null;
        const lower = v.toLowerCase();
        if (lower === 'tarjeta credito/debito' || lower === 'tarjeta crédito/débito' || lower === 'tarjeta de crédito/débito') return 'Tarjeta crédito/débito';
        if (lower === 'card' || lower === 'tarjeta' || lower === 'cardpayment' || lower === 'card payment') return null;
        if (['sale', 'authorization', 'capture', 'void', 'refund', 'pending', 'success', 'error'].includes(lower)) return null;
        return v;
    },

    extractPaymentMethodFromObj(obj) {
        if (!obj || typeof obj !== 'object') return null;

        const txSources = [
            obj.transactions,
            obj.paymentMethods,
            obj.paymentCollections?.nodes?.[0]?.transactions,
            obj.paymentCollections?.nodes?.[0]?.paymentMethods,
            obj.paymentCollections?.nodes?.map(n => n.paymentMethods).flat(),
            obj.data?.order?.transactions,
            obj.data?.order?.paymentMethods,
            obj.data?.order?.paymentCollections?.nodes?.[0]?.transactions,
            obj.data?.order?.paymentCollections?.nodes?.[0]?.paymentMethods
        ].filter(Array.isArray);
        const transactions = txSources.flat();
        if (transactions.length > 0) {
            let bestName = null;
            let bestCardInfo = '';

            for (const tx of transactions) {
                if (!tx || typeof tx !== 'object') continue;

                const details = tx.paymentDetails;
                let cardInfo = '';
                if (details) {
                    if (details.cardBrand && details.last4) {
                        cardInfo = `${details.cardBrand} •••• ${details.last4}`;
                    } else if (details.cardBrand) {
                        cardInfo = details.cardBrand;
                    } else if (details.last4) {
                        cardInfo = `•••• ${details.last4}`;
                    }
                }

                const gatewayName = tx.gateway ? OrderExtractor.cleanPaymentMethodLabel(tx.gateway) : null;
                const iconName = tx.paymentIcon?.altText ? OrderExtractor.cleanPaymentMethodLabel(tx.paymentIcon.altText) : null;
                const methodName = tx.paymentDetails?.paymentMethodName ? OrderExtractor.cleanPaymentMethodLabel(tx.paymentDetails.paymentMethodName) : null;
                const typeName = tx.typeDetails?.name ? OrderExtractor.cleanPaymentMethodLabel(tx.typeDetails.name) : null;
                const directName = tx.name ? OrderExtractor.cleanPaymentMethodLabel(tx.name) : null;
                const localBrand = tx.paymentDetails?.brand ? OrderExtractor.cleanPaymentMethodLabel(tx.paymentDetails.brand) : null;

                const isGeneric = (n) => n === 'Tarjeta crédito/débito' || n === 'Card' || n === 'CardPayment';

                if (gatewayName) {
                    bestName = gatewayName;
                    if (cardInfo) bestCardInfo = cardInfo;
                    break;
                }
                const candidate = localBrand || typeName || methodName || iconName || directName;
                if (candidate) {
                    if (!bestName) {
                        bestName = candidate;
                        if (cardInfo) bestCardInfo = cardInfo;
                    } else if (isGeneric(bestName) && !isGeneric(candidate)) {
                        bestName = candidate;
                        if (cardInfo) bestCardInfo = cardInfo;
                    }
                }
                if (cardInfo && !bestCardInfo) bestCardInfo = cardInfo;
            }

            if (bestName) return bestCardInfo ? `${bestName} (${bestCardInfo})` : bestName;
            if (bestCardInfo) return bestCardInfo;
        }

        if (obj.paymentMethodName && typeof obj.paymentMethodName === 'string') return OrderExtractor.cleanPaymentMethodLabel(obj.paymentMethodName);
        if (obj.paymentMethod) {
            if (typeof obj.paymentMethod === 'string') return OrderExtractor.cleanPaymentMethodLabel(obj.paymentMethod);
            if (typeof obj.paymentMethod === 'object' && obj.paymentMethod.name) return OrderExtractor.cleanPaymentMethodLabel(obj.paymentMethod.name);
        }
        if (obj.transactionGateway && typeof obj.transactionGateway === 'string') return OrderExtractor.cleanPaymentMethodLabel(obj.transactionGateway);
        if (obj.gateway && typeof obj.gateway === 'string') return OrderExtractor.cleanPaymentMethodLabel(obj.gateway);
        if (obj.data?.order?.transactionGateway && typeof obj.data.order.transactionGateway === 'string') return OrderExtractor.cleanPaymentMethodLabel(obj.data.order.transactionGateway);
        if (obj.data?.order?.paymentMethodName && typeof obj.data.order.paymentMethodName === 'string') return OrderExtractor.cleanPaymentMethodLabel(obj.data.order.paymentMethodName);

        return null;
    },

    findDeepNote(obj) {
        if (!obj || typeof obj !== 'object') return null;
        if (obj.note && typeof obj.note === 'string' && obj.note.trim()) return obj.note.trim();
        if (obj.customerNote && typeof obj.customerNote === 'string' && obj.customerNote.trim()) return obj.customerNote.trim();
        if (Array.isArray(obj.customAttributes) && obj.customAttributes.length > 0) {
            const attrStr = obj.customAttributes.map(a => `${a.key}: ${a.value}`).join(' | ');
            if (attrStr.trim()) return attrStr.trim();
        }
        if (Array.isArray(obj.custom_attributes) && obj.custom_attributes.length > 0) {
            const attrStr = obj.custom_attributes.map(a => `${a.key || a.name}: ${a.value}`).join(' | ');
            if (attrStr.trim()) return attrStr.trim();
        }
        if (Array.isArray(obj)) {
            for (const item of obj) {
                const res = OrderExtractor.findDeepNote(item);
                if (res) return res;
            }
        } else {
            for (const k in obj) {
                if (typeof obj[k] === 'object') {
                    const res = OrderExtractor.findDeepNote(obj[k]);
                    if (res) return res;
                }
            }
        }
        return null;
    },

    extractOrdersFromObj(obj, uniqueOrders, isDetailResponse = false, onPageInfo = null) {
        if (!obj || typeof obj !== 'object') return false;
        let updated = false;

        if (obj.pageInfo && typeof obj.pageInfo.hasNextPage === 'boolean' && onPageInfo) {
            onPageInfo(obj.pageInfo.hasNextPage);
        }

        if (Array.isArray(obj)) {
            obj.forEach(item => {
                if (OrderExtractor.extractOrdersFromObj(item, uniqueOrders, isDetailResponse, onPageInfo)) updated = true;
            });
            return updated;
        }

        const name = obj.name || obj.orderNumber;
        const amount = obj.totalPrice?.amount || obj.currentTotalPrice?.amount || obj.totalPrice || obj.total;
        const date = obj.processedAt || obj.createdAt || obj.processed_at || obj.created_at;
        const gid = (obj.id && typeof obj.id === 'string' && obj.id.startsWith('gid://')) ? obj.id : null;

        // Capturar precio sin descuento
        const priceBefore = obj.totalPriceBeforeDiscounts?.amount || obj.subtotalBeforeDiscounts?.amount || null;

        let targetKey = null;
        if (name && typeof name === 'string' && (name.startsWith('#') || name.startsWith('CJ'))) {
            targetKey = name.startsWith('#') ? name.trim() : `#${name.trim()}`;
        } else if (gid) {
            targetKey = Object.keys(uniqueOrders).find(k => uniqueOrders[k].gid === gid);
        }

        if (targetKey) {
            const existing = uniqueOrders[targetKey] || {};
            const rawPriceNum = (amount !== undefined) ? (typeof amount === 'object' ? parseFloat(amount.amount) : parseFloat(amount)) : NaN;
            const priceNum = !isNaN(rawPriceNum) ? rawPriceNum : (existing.price || 0);

            const priceBeforeNum = priceBefore ? parseFloat(priceBefore) : null;
            const discountCode = OrderExtractor.findDeepDiscountCode(obj);
            const discountAmount = OrderExtractor.findDeepDiscountAmount(obj);
            const discountType = OrderExtractor.findDeepDiscountType(obj) || (existing.discountType || null);

            const extractedItems = OrderExtractor.extractLineItemsFromObj(obj);
            const combinedItems = (extractedItems.length > 0) ? extractedItems : (existing.items || null);

            const extractedNote = OrderExtractor.findDeepNote(obj);
            const note = extractedNote || existing.note || null;
            const extractedPaymentMethod = OrderExtractor.extractPaymentMethodFromObj(obj);
            const paymentMethod = isDetailResponse
                ? (extractedPaymentMethod || (existing.paymentMethod && existing.paymentMethod !== 'CARD' ? existing.paymentMethod : null))
                : (existing.paymentMethod || null);

            uniqueOrders[targetKey] = {
                price: priceNum,
                priceBeforeDiscounts: priceBeforeNum || existing.priceBeforeDiscounts || (priceNum && discountAmount > 0 ? priceNum + discountAmount : null),
                discountAmount: discountAmount > 0 ? discountAmount : (existing.discountAmount || 0),
                date: date || existing.date || null,
                discountCode: discountCode || existing.discountCode || null,
                discountType: discountType || existing.discountType || null,
                gid: gid || existing.gid || null,
                detailFetched: isDetailResponse ? true : (existing.detailFetched || false),
                verifiedNoDiscount: isDetailResponse ? true : (existing.verifiedNoDiscount || false),
                items: combinedItems,
                note: note,
                paymentMethod: paymentMethod,
                syncAttempts: existing.syncAttempts || 0
            };
            updated = true;
            return updated;
        }

        for (const key in obj) {
            if (obj[key] && typeof obj[key] === 'object') {
                if (OrderExtractor.extractOrdersFromObj(obj[key], uniqueOrders, isDetailResponse, onPageInfo)) updated = true;
            }
        }
        return updated;
    }

    };

    const OrderAnalytics = {
    getCapturedDiscountCodes(ordersMap) {
        const codes = new Set();
        for (const key in ordersMap) {
            if (ordersMap[key]?.discountCode) {
                codes.add(ordersMap[key].discountCode);
            }
        }
        return Array.from(codes);
    },

    getDiscountBreakdown(ordersMap) {
        const discountsMap = {};
        for (const key in ordersMap) {
            const order = ordersMap[key];
            if (order) {
                let code = order.discountCode;
                const discountType = order.discountType || null;
                if (!code && (order.discountAmount && order.discountAmount > 0)) {
                    if (discountType === 'manual') {
                        code = 'Descuento Sin Nombre (Manual)';
                    } else if (discountType === 'automatic') {
                        code = 'Descuento Sin Nombre (Automático)';
                    } else {
                        code = 'Descuento Sin Nombre (Automático / Manual)';
                    }
                }
                if (code) {
                    if (!discountsMap[code]) {
                        discountsMap[code] = { code: code, count: 0, totalSaved: 0, type: discountType, orders: [] };
                    }
                    discountsMap[code].count += 1;
                    discountsMap[code].totalSaved += (order.discountAmount || 0);
                    discountsMap[code].orders.push({ name: key, gid: order.gid || null });
                }
            }
        }
        return Object.values(discountsMap).sort((a, b) => b.totalSaved - a.totalSaved);
    },

    getPaymentBreakdown(ordersMap) {
        const paymentsMap = {};
        for (const key in ordersMap) {
            const order = ordersMap[key];
            const method = OrderExtractor.cleanPaymentMethodLabel(order.paymentMethod) || 'No especificado / Estándar';
            if (!paymentsMap[method]) {
                paymentsMap[method] = { method: method, count: 0, totalSpent: 0, orders: [] };
            }
            paymentsMap[method].count += 1;
            paymentsMap[method].totalSpent += (order.price || 0);
            paymentsMap[method].orders.push({ name: key, gid: order.gid || null });
        }
        return Object.values(paymentsMap).sort((a, b) => b.totalSpent - a.totalSpent);
    },

    getTopProducts(ordersMap, sortBy = 'quantity') {
        const map = {};
        for (const key in ordersMap) {
            const order = ordersMap[key];
            if (Array.isArray(order.items)) {
                // Descuento a nivel de TODA la orden: si los ítems no traen descuento individual,
                // prorratear el descuento de la orden proporcionalmente sobre cada ítem.
                const orderDiscountTotal = order.discountAmount || 0;
                const orderItemsArr = order.items;
                const orderListTotal = orderItemsArr.reduce((s, x) => s + (x.priceBefore || x.price || 0), 0);

                order.items.forEach(it => {
                    const itemTitle = it.title ? String(it.title).trim() : '';
                    let groupKey = TextUtils.slugify(itemTitle) || itemTitle.toLowerCase();
                    if (it.url) {
                        const handleMatch = String(it.url).match(/\/products\/([^/?#]+)/);
                        if (handleMatch && handleMatch[1]) groupKey = handleMatch[1].toLowerCase();
                    }
                    if (!map[groupKey]) {
                        map[groupKey] = {
                            title: itemTitle,
                            quantity: 0,
                            totalSpent: 0,
                            imageUrl: it.imageUrl,
                            url: it.url,
                            prices: [],
                            dates: [],
                            history: [],
                            variants: {}
                        };
                    }
                    const qty = it.quantity > 0 ? it.quantity : 1;
                    const unitPrice = qty > 0 ? (it.price / qty) : it.price;
                    const unitPriceGross = qty > 0 ? (it.priceBefore ? it.priceBefore / qty : unitPrice) : unitPrice;
                    const variantName = it.variantTitle || 'Estándar';

                    let unitPaid = unitPrice;
                    let unitList = unitPriceGross;
                    const hasItemDiscount = it.priceBefore && it.priceBefore > it.price;
                    if (hasItemDiscount) {
                        unitPaid = unitPrice;
                    } else if (orderDiscountTotal > 0 && orderListTotal > 0) {
                        const grossItemTotal = it.priceBefore || it.price || 0;
                        const itemShare = orderDiscountTotal * (grossItemTotal / orderListTotal);
                        const discountedItemTotal = Math.max(0, grossItemTotal - itemShare);
                        unitPaid = qty > 0 ? discountedItemTotal / qty : discountedItemTotal;
                        unitList = qty > 0 ? grossItemTotal / qty : grossItemTotal;
                    }
                    const unitDiscount = unitList > unitPaid ? (unitList - unitPaid) : 0;

                    map[groupKey].quantity += qty;
                    map[groupKey].totalSpent += it.price;
                    if (it.imageUrl && !map[groupKey].imageUrl) {
                        map[groupKey].imageUrl = it.imageUrl;
                    }
                    if (it.url && !map[groupKey].url) {
                        map[groupKey].url = it.url;
                    }
                    map[groupKey].prices.push(unitPaid);

                    if (!map[groupKey].variants[variantName]) {
                        map[groupKey].variants[variantName] = {
                            name: variantName,
                            quantity: 0,
                            totalSpent: 0,
                            prices: [],
                            ordersCount: 0
                        };
                    }
                    map[groupKey].variants[variantName].quantity += qty;
                    map[groupKey].variants[variantName].totalSpent += it.price;
                    map[groupKey].variants[variantName].ordersCount += 1;
                    if (unitPaid > 0) {
                        map[groupKey].variants[variantName].prices.push(unitPaid);
                        map[groupKey].prices.push(unitPaid);
                    }

                    if (order.date) {
                        map[groupKey].dates.push(order.date);
                    }

                    map[groupKey].history.push({
                        orderName: key,
                        orderGid: order.gid || null,
                        date: order.date || null,
                        unitPricePaid: unitPaid,
                        unitPriceGross: unitList,
                        discountAmount: unitDiscount,
                        discountCode: order.discountCode || null,
                        variantName: variantName
                    });
                });
            }
        }

        const result = Object.values(map).map(p => {
            const uniquePrices = Array.from(new Set(p.prices.map(px => parseFloat(px.toFixed(2))))).sort((a, b) => a - b);
            const minPrice = uniquePrices.length > 0 ? uniquePrices[0] : 0;
            const maxPrice = uniquePrices.length > 0 ? uniquePrices[uniquePrices.length - 1] : 0;
            const hasPriceVariation = uniquePrices.length > 1;

            const parsedDates = p.dates.map(d => DateFormatter.parse(d)).filter(Boolean).sort((a, b) => a - b);
            const firstDateStr = parsedDates.length > 0 ? DateFormatter.formatDateShort(parsedDates[0].toISOString()) : null;
            const lastDateStr = parsedDates.length > 0 ? DateFormatter.formatDateShort(parsedDates[parsedDates.length - 1].toISOString()) : null;
            let dateRangeStr = '';
            if (firstDateStr && lastDateStr) {
                dateRangeStr = firstDateStr === lastDateStr ? firstDateStr : `${firstDateStr} ➔ ${lastDateStr}`;
            }

            p.history.sort((a, b) => {
                const da = DateFormatter.parse(a.date);
                const db = DateFormatter.parse(b.date);
                return (da && db) ? db - da : 0;
            });

            // Agrupar histórico secuencialmente por fecha cronológica (del más reciente al más antiguo).
            // Solo agrupar si son compras CONSECUTIVAS al mismo precio y descuento para no mezclar periodos temporales distintos.
            const groupedHistory = [];
            p.history.forEach(h => {
                const paidKey = parseFloat(h.unitPricePaid.toFixed(2));
                const grossKey = parseFloat(h.unitPriceGross.toFixed(2));
                const discountKey = h.discountCode || '';

                const lastGroup = groupedHistory[groupedHistory.length - 1];
                const isSameAsLast = lastGroup &&
                    Math.abs(lastGroup.unitPricePaid - h.unitPricePaid) < 0.01 &&
                    Math.abs(lastGroup.unitPriceGross - h.unitPriceGross) < 0.01 &&
                    (lastGroup.discountCode || '') === discountKey;

                if (isSameAsLast) {
                    if (h.variantName && !lastGroup.variantNames.includes(h.variantName)) {
                        lastGroup.variantNames.push(h.variantName);
                    }
                    lastGroup.orders.push({ orderName: h.orderName, orderGid: h.orderGid });
                    lastGroup.dates.push(h.date);
                } else {
                    groupedHistory.push({
                        variantNames: [h.variantName],
                        unitPricePaid: h.unitPricePaid,
                        unitPriceGross: h.unitPriceGross,
                        discountAmount: h.discountAmount,
                        discountCode: h.discountCode,
                        orders: [{ orderName: h.orderName, orderGid: h.orderGid }],
                        dates: [h.date]
                    });
                }
            });

            const variantList = Object.values(p.variants).map(v => {
                const uPrices = Array.from(new Set(v.prices.map(px => parseFloat(px.toFixed(2))))).sort((a, b) => a - b);
                const minVPrice = uPrices.length > 0 ? uPrices[0] : 0;
                const maxVPrice = uPrices.length > 0 ? uPrices[uPrices.length - 1] : 0;
                const hasVIncrease = maxVPrice > minVPrice;
                const increasePercent = hasVIncrease && minVPrice > 0 ? (((maxVPrice - minVPrice) / minVPrice) * 100).toFixed(1) : '0';

                return {
                    ...v,
                    uniquePrices: uPrices,
                    minPrice: minVPrice,
                    maxPrice: maxVPrice,
                    hasIncrease: hasVIncrease,
                    increasePercent: increasePercent
                };
            }).sort((a, b) => b.quantity - a.quantity);

            return {
                ...p,
                minPrice,
                maxPrice,
                hasPriceVariation,
                uniquePrices,
                dateRangeStr,
                variantList,
                groupedHistory
            };
        });

        return result.sort(SortStrategies[sortBy] || SortStrategies.quantity);
    },

    buildProductHistoryTooltip(p) {
        if (!p || !Array.isArray(p.history) || p.history.length === 0) return '';

        const lines = [];
        lines.push(`📅 Periodo Activo: ${p.dateRangeStr || 'Sin fecha'}`);
        lines.push(`📦 Total Comprado: ${p.quantity} und. en ${p.history.length} ${p.history.length === 1 ? 'pedido' : 'pedidos'}`);
        lines.push(`--- Histórico de Compras ---`);

        p.history.forEach((h, idx) => {
            const dateFormatted = DateFormatter.formatDateShort(h.date) || 'Sin fecha';
            const paidStr = CurrencyFormatter.format(h.unitPricePaid);
            let line = `#${idx + 1} [${dateFormatted}] Pedido ${h.orderName}: Pagado ${paidStr}/und.`;
            if (h.unitPriceGross && h.unitPriceGross > (h.unitPricePaid + 1)) {
                const grossStr = CurrencyFormatter.format(h.unitPriceGross);
                const savedStr = CurrencyFormatter.format(h.unitPriceGross - h.unitPricePaid);
                line += ` (Lista sin desc: ${grossStr} | Ahorro: ${savedStr})`;
            } else {
                line += ` (Sin desc. adicional)`;
            }
            if (h.discountCode) {
                line += ` [${h.discountCode}]`;
            }
            lines.push(line);
        });

        return lines.join('\n');
    }
    };

    const OrderFilterService = {
    filterOrders(ordersMap) {
        const now = new Date();
        const mode = AppState.filter.mode;
        return Object.keys(ordersMap).filter(id => {
            const order = ordersMap[id];
            if (!order) return false;
            if (mode !== 'all') {
                if (!order.date) return false;
                const orderDate = DateFormatter.parse(order.date);
                if (!orderDate || isNaN(orderDate.getTime())) return false;
                const strategy = FilterStrategies.date[mode];
                if (!strategy || !strategy(orderDate, AppState.filter, now)) return false;
            }
            return FilterStrategies.matchesDiscount(order, AppState.filter.discount);
        });
    },

    getFilteredOrdersMap() {
        const allOrders = deps.repository.getAll();
        const filteredIds = OrderFilterService.filterOrders(allOrders);
        const filteredMap = {};
        filteredIds.forEach(id => {
            if (allOrders[id]) {
                filteredMap[id] = allOrders[id];
            }
        });
        return filteredMap;
    }

    };

    // Cadena de proveedores de detalles (OCP/DIP): añadir una fuente no modifica el servicio de sincronización.
    // Contrato: { name, canRun(ctx), async fetch(item, ctx) -> { updated, paymentFound } }
    async function requestDetailsJson(url, options) {
        try {
            const resp = await deps.http.fetch(url, options);
            if (resp.status === 429) {
                await new Promise(r => setTimeout(r, 1500));
                return null;
            }
            return resp.ok ? await NetworkUtils.parseResponseSafely(resp) : null;
        } catch (e) { return null; }
    }

    function mergeOrderDetails(resJson, itemName, fromDataOrder) {
        const orderNode = fromDataOrder ? resJson?.data?.order : resJson?.order;
        if (!orderNode) return null;
        if (!orderNode.name) orderNode.name = itemName;
        const currentOrders = deps.repository.getAll();
        if (!OrderExtractor.extractOrdersFromObj(resJson, currentOrders, true, hasNextPage => {
            AppState.sync.hasMorePagesDetected = hasNextPage;
        })) return null;
        if (currentOrders[itemName]) currentOrders[itemName].detailFetched = true;
        deps.repository.save(currentOrders);
        return currentOrders[itemName] || null;
    }

    const OrderDetailsProviders = [
        {
            name: 'GraphQL OrderDetails',
            canRun: () => true,
            async fetch(item, ctx) {
                const resJson = await requestDetailsJson(ctx.graphqlUrl + '?operation=OrderDetails', {
                    method: 'POST',
                    credentials: 'include',
                    headers: ctx.defaultReqHeaders,
                    body: JSON.stringify({
                        operationName: 'OrderDetails',
                        variables: { orderId: item.gid, lineItemsFirst: 250 },
                        query: ORDER_DETAILS_QUERY
                    })
                });
                const order = resJson ? mergeOrderDetails(resJson, item.name, true) : null;
                return { updated: !!order, paymentFound: !!(order && order.paymentMethod) };
            }
        },
        {
            name: 'Remix Loader',
            canRun: (ctx) => !ctx.fetchedSuccess || !ctx.paymentFound,
            async fetch(item, ctx) {
                const resJson = await requestDetailsJson(ctx.remixUrl, {
                    method: 'GET',
                    credentials: 'include',
                    headers: { 'Accept': 'application/json, text/plain, */*' }
                });
                const order = resJson ? mergeOrderDetails(resJson, item.name, false) : null;
                return { updated: !!order, paymentFound: !!(order && order.paymentMethod) };
            }
        },
        {
            name: 'GraphQL LineItems',
            canRun: (ctx) => (!ctx.fetchedSuccess || !ctx.paymentFound) && !!ctx.authHeader,
            async fetch(item, ctx) {
                const resJson = await requestDetailsJson(ctx.graphqlUrl + '?operation=LineItems', {
                    method: 'POST',
                    credentials: 'include',
                    headers: ctx.defaultReqHeaders,
                    body: JSON.stringify({
                        operationName: 'LineItems',
                        variables: { orderId: item.gid, lineItemsFirst: 250 },
                        query: LINE_ITEMS_QUERY
                    })
                });
                const order = resJson ? mergeOrderDetails(resJson, item.name, true) : null;
                return { updated: !!order, paymentFound: !!(order && order.paymentMethod) };
            }
        }
    ];

    const OrderSyncService = {
    async loadAllOrders(withScroll = false, forceAll = false) {
        if (AppState.sync.isAutoLoadingAll) return;
        AppState.sync.isAutoLoadingAll = true;
        AppController.updateDashboard();

        let count = 0;
        const maxAttempts = 200;

        const ensureButton = async () => {
            if (withScroll) window.scrollTo({ top: document.body.scrollHeight, behavior: 'auto' });
            for (let i = 0; i < 8; i++) {
                const b = DomQuery.getPaginationButton();
                if (b) return b;
                await new Promise(resolve => setTimeout(resolve, 500));
                DomScanner.scanDOMOrders();
                if (withScroll) window.scrollTo({ top: document.body.scrollHeight, behavior: 'auto' });
            }
            return null;
        };

        try {
            while (count < maxAttempts) {
                if (AppState.sync.userStoppedSync || AppState.sync.isSyncCancelled) break;

                // Si no se fuerza la carga completa y ya detectamos órdenes cacheadas en el DOM, nos detenemos.
                if (!forceAll) {
                    const articles = document.querySelectorAll('article');
                    let foundCached = false;
                    const cachedOrders = deps.repository.getAll();
                    for (const article of articles) {
                        const orderId = DomQuery.extractOrderIdFromArticle(article);
                        if (orderId && cachedOrders[orderId]) {
                            foundCached = true;
                            break;
                        }
                    }
                    if (foundCached && articles.length > 0) {
                        Logger.logAnalytics('🛑 Deteniendo carga automática: se encontraron pedidos que ya están en caché.');
                        break;
                    }
                }

                const loadBtn = await ensureButton();
                if (!loadBtn || AppState.sync.userStoppedSync || AppState.sync.isSyncCancelled) break;
                loadBtn.click();
                count++;
                await new Promise(resolve => setTimeout(resolve, 600));
                DomScanner.scanDOMOrders();
            }
        } catch (err) {
            Logger.logAnalytics('Error en loadAllOrders:', err);
        } finally {
            AppState.sync.isAutoLoadingAll = false;
            AppState.sync.hasMorePagesDetected = false;
            AppController.updateDashboard();
        }
        await OrderSyncService.syncMissingOrderDetails(null, true);
    },

    async scrollToOrder(position) {
        if (position === 'first') {
            const articles = document.querySelectorAll('article');
            if (articles.length > 0) {
                articles[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
            } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        } else if (position === 'last') {
            const pagBtn = DomQuery.getPaginationButton();
            if (pagBtn) {
                await OrderSyncService.loadAllOrders(true, true);
            }

            const articles = document.querySelectorAll('article');
            if (articles.length > 0) {
                articles[articles.length - 1].scrollIntoView({ behavior: 'smooth', block: 'center' });
            } else {
                window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
            }
        }
    },

    async syncMissingOrderDetails(forceKey = null, forceRun = false) {
        if (AppState.sync.isSyncingDetails || AppState.sync.userStoppedSync || AppState.sync.isAutoLoadingAll) return;
        if (AppState.sync.nextRetryAt && Date.now() < AppState.sync.nextRetryAt) return;
        const ordersMap = deps.repository.getAll();
        const orderKeys = Object.keys(ordersMap);

        const pendingList = [];
        const currentGid = AppState.route.isDetailPage && AppState.route.detailOrderId ? `gid://shopify/Order/${AppState.route.detailOrderId}` : null;
        const isCurrentOrder = (k, o) => currentGid && (o.gid === currentGid || k === `#${AppState.route.detailOrderId}`);
        for (const key of orderKeys) {
            const order = ordersMap[key];
            if (AppState.route.isDetailPage && !isCurrentOrder(key, order)) continue;
            const numericMatch = key.match(/\d+/);
            const gid = order.gid || (numericMatch ? `gid://shopify/Order/${numericMatch[0]}` : null);
            const isFullyVerified = !!(order.detailFetched || order.verifiedNoDiscount);
            const attempts = order.syncAttempts || 0;
            // Reparación automática de cachés con descuentos duplicados por versiones anteriores
            const needsDiscountFix = (order.price || 0) > 0 && (order.discountAmount || 0) > order.price;

            if (gid && (forceKey === key || (!isFullyVerified && attempts < 3) || needsDiscountFix)) {
                pendingList.push({ name: key, gid: gid, attempts: attempts });
            }
        }

        if (pendingList.length === 0) {
            AppState.sync.pendingSyncTotal = 0;
            AppState.sync.pendingSyncCurrent = 0;
            AppState.sync.pendingSyncOrderName = '';
            return;
        }

        pendingList.sort((a, b) => {
            const na = parseInt(String(a.name).replace(/\D/g, ''), 10) || 0;
            const nb = parseInt(String(b.name).replace(/\D/g, ''), 10) || 0;
            if (na !== nb) return nb - na;

            const gida = parseInt(String(a.gid || '').replace(/\D/g, ''), 10) || 0;
            const gidb = parseInt(String(b.gid || '').replace(/\D/g, ''), 10) || 0;
            if (gida !== gidb) return gidb - gida;

            const da = DateFormatter.parse(ordersMap[a.name]?.date);
            const db = DateFormatter.parse(ordersMap[b.name]?.date);
            if (da && db) return db.getTime() - da.getTime();
            return 0;
        });

        AppState.sync.isSyncingDetails = true;
        AppState.sync.isSyncCancelled = false;
        AppState.sync.hasMorePagesDetected = false;
        AppState.sync.pendingSyncTotal = pendingList.length;
        AppState.sync.pendingSyncCurrent = 0;

        const basePath = deps.http.getApiBaseUrl();
        const graphqlUrl = window.location.origin + basePath + '/account/customer/api/unstable/graphql';

        const authHeader = deps.auth.getToken();
        const defaultReqHeaders = {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        };
        if (authHeader) {
            defaultReqHeaders['Authorization'] = authHeader;
            AppState.sync.nextRetryAt = 0;
        }

        Logger.logAnalytics(`🔄 Iniciando sincronización de ${pendingList.length} pedidos pendientes...`);

        try {
            for (let i = 0; i < pendingList.length; i++) {
                if (AppState.sync.isSyncCancelled || AppState.sync.userStoppedSync) {
                    Logger.logAnalytics('🛑 Sincronización detenida por el usuario.');
                    break;
                }

                AppState.sync.pendingSyncCurrent = i + 1;
                const item = pendingList[i];
                AppState.sync.pendingSyncOrderName = item.name;
                Logger.logAnalytics(`🔄 [${i + 1}/${pendingList.length}] Consultando detalles, productos y notas de:`, item.name);
                const numericId = item.gid.replace('gid://shopify/Order/', '');
                const ctx = {
                    graphqlUrl,
                    remixUrl: `${window.location.origin}${basePath}/account/orders/${item.gid.replace('gid://shopify/Order/', '')}?_data=routes%2Faccount.orders.%24id`,
                    defaultReqHeaders,
                    authHeader,
                    fetchedSuccess: false,
                    paymentFound: false
                };
                let fetchedSuccess = false;
                let paymentFound = false;
                for (const provider of OrderDetailsProviders) {
                    if (!provider.canRun(ctx)) continue;
                    try {
                        const result = await provider.fetch(item, ctx);
                        if (result.updated) {
                            fetchedSuccess = true;
                            paymentFound = paymentFound || result.paymentFound;
                            ctx.fetchedSuccess = fetchedSuccess;
                            ctx.paymentFound = paymentFound;
                            Logger.logAnalytics(`✅ [${provider.name}] Sincronización exitosa para:`, item.name);
                        }
                    } catch (e) { }
                }

                // Manejo de reintentos y actualización de estado
                let finalOrders = deps.repository.getAll();
                if (finalOrders[item.name]) {
                    if (fetchedSuccess) {
                        finalOrders[item.name].detailFetched = true;
                        if (finalOrders[item.name].paymentMethod) {
                            finalOrders[item.name].syncAttempts = 0;
                        } else {
                            const currentAttempts = (finalOrders[item.name].syncAttempts || 0) + 1;
                            finalOrders[item.name].syncAttempts = currentAttempts;
                            if (currentAttempts >= 3) {
                                Logger.logAnalytics(`⚠️ Sin método de pago tras ${currentAttempts} intentos para: ${item.name}`);
                            }
                        }
                    } else {
                        // Solo incrementar syncAttempts si se contó con token de autorización
                        if (authHeader) {
                            const currentAttempts = (finalOrders[item.name].syncAttempts || 0) + 1;
                            finalOrders[item.name].syncAttempts = currentAttempts;
                            if (currentAttempts >= 3) {
                                finalOrders[item.name].detailFetched = true;
                                Logger.logAnalytics(`⚠️ Máximo de 3 intentos alcanzado para: ${item.name}`);
                            } else {
                                Logger.logAnalytics(`⚠️ Intento ${currentAttempts}/3 fallido para: ${item.name}. Se reintentará en el próximo ciclo.`);
                            }
                        } else {
                            AppState.sync.nextRetryAt = Date.now() + 10000;
                            Logger.logAnalytics(`ℹ️ Esperando token de autorización para consultar: ${item.name}`);
                        }
                    }
                    deps.repository.save(finalOrders);
                }

                deps.repository.saveSyncProgress(AppState.sync);
                AppController.updateDashboard();
                if (AppState.sync.isSyncCancelled || AppState.sync.userStoppedSync) break;
                await new Promise(r => setTimeout(r, 450));
                if (AppState.sync.isSyncCancelled || AppState.sync.userStoppedSync) break;
            }
        } finally {
            AppState.sync.isSyncingDetails = false;
            AppState.sync.pendingSyncTotal = 0;
            AppState.sync.pendingSyncCurrent = 0;
            AppState.sync.pendingSyncOrderName = '';
            deps.repository.clearSyncProgress();
            if (AppState.sync.userStoppedSync) {
                AppState.sync.lastDashboardStateHash = '';
            }
            // Refrescar el panel al terminar: sin esto el badge queda en
            // «Detalles N/N (100%)» y el botón «Detener» visible indefinidamente.
            AppController.updateDashboard();
        }
    },

    forceSyncCurrentOrder(orderName) {
        const trySync = () => {
            if (AppState.sync.isSyncingDetails || AppState.sync.isAutoLoadingAll || AppState.sync.userStoppedSync) {
                setTimeout(trySync, 800);
                return;
            }
            OrderSyncService.syncMissingOrderDetails(orderName);
        };
        trySync();
    }

    };

    const FetchInterceptor = {
    setupFetchInterceptor() {
        const targetWindow = deps.http.getTargetWindow();

        try {
            const originalXHRSetHeader = targetWindow.XMLHttpRequest.prototype.setRequestHeader;
            targetWindow.XMLHttpRequest.prototype.setRequestHeader = function (header, value) {
                if (header && typeof header === 'string' && header.toLowerCase() === 'authorization' && value && value.includes('shcat_')) {
                    deps.auth.setToken(value);
                }
                return originalXHRSetHeader.apply(this, arguments);
            };
        } catch (ex) { }

        const originalFetch = targetWindow.fetch;
        targetWindow.fetch = async function (...args) {
            const firstArg = args[0];
            const options = args[1];

            if (firstArg && typeof firstArg === 'object' && firstArg.headers) {
                deps.auth.capture(firstArg.headers);
            }
            if (options && options.headers) {
                deps.auth.capture(options.headers);
            }

            const response = await originalFetch.apply(this, args);
            try {
                let requestUrl = (typeof firstArg === 'string') ? firstArg : (firstArg?.url || '');
                if (requestUrl.includes('graphql') || requestUrl.includes('/account') || requestUrl.includes('/api')) {
                    const clone = response.clone();
                    clone.json().then(res => {
                        let uniqueOrders = deps.repository.getAll();
                        const looksDetail = (() => {
                            const o = res?.data?.order;
                            if (!o) return false;
                            return Array.isArray(o.transactions) && o.transactions.some(t => t && (t.typeDetails?.name || t.paymentDetails || t.paymentIcon?.altText));
                        })();
                        if (OrderExtractor.extractOrdersFromObj(res, uniqueOrders, looksDetail, hasNextPage => {
                            AppState.sync.hasMorePagesDetected = hasNextPage;
                        })) {
                            deps.repository.save(uniqueOrders);
                            AppController.updateDashboard();
                        }
                    }).catch(() => { });
                }
            } catch (err) { }
            return response;
        };
    }

    };

    const DashboardView = {
    // Vista del panel: recibe un único DashboardViewModel (ISP) y delega en constructores puros
    renderPanel(vm) {
        if (AppState.route.isDetailPage) {
            const existingPanel = document.getElementById('shopify-top-analytics-panel');
            if (existingPanel) existingPanel.remove();
            return;
        }
        const { count, totalSpentFormatted, totalGrossFormatted, totalSavingsFormatted, avgFormatted, statusText, statusBgColor = null, isLoading = false } = vm;
        let panel = document.getElementById('shopify-top-analytics-panel');
        const themeColor = DomQuery.getBrandColor();
        const accentColor = ColorContrast.darkenToReadable(themeColor);
        const strongAccent = ColorContrast.darkenToReadable(themeColor, 7);
        const brandTint = ColorContrast.tint(themeColor, 0.82);
        const brandBorder = ColorContrast.tint(themeColor, 0.55);
        const badgeColor = statusBgColor || accentColor;
        const ordersMap = deps.repository.getAll();
        const discountCodes = OrderAnalytics.getCapturedDiscountCodes(ordersMap);
        const topProducts = OrderAnalytics.getTopProducts(OrderFilterService.getFilteredOrdersMap());
        const topProduct = topProducts.length > 0 ? topProducts[0] : null;
        const topProductTitle = topProduct ? (topProduct.title.length > 22 ? topProduct.title.substring(0, 22) + '...' : topProduct.title) : 'Sin datos';
        const topProductSub = topProduct ? `${topProduct.quantity} und. · ${CurrencyFormatter.format(topProduct.totalSpent)}` : 'Sincronizando...';

        if (!panel) {
            panel = document.createElement('div');
            panel.id = 'shopify-top-analytics-panel';
            panel.style.cssText = `
                margin-top: 10px;
                margin-bottom: 20px;
                background: #ffffff;
                border: 1px solid #e4e4e7;
                border-radius: 12px;
                padding: 16px 20px;
                font-family: 'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
                color: #09090b;
                display: flex;
                flex-direction: column;
                gap: 16px;
                box-shadow: 0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04);
                width: 100%;
                max-width: 950px;
                margin-left: auto;
                margin-right: auto;
                box-sizing: border-box;
                grid-column: 1 / -1;
                flex-basis: 100%;
                z-index: 999;
            `;
        }

        DomQuery.attachPanelToDOM(panel);
        const isEditing = panel.contains(document.activeElement);

        if (isLoading && !panel.querySelector('#shopify-stat-count')) {
            panel.innerHTML = this.renderLoadingHtml();
        } else if (!isEditing || !panel.querySelector('#shopify-stat-count')) {
            panel.innerHTML = this.renderDashboardHtml({
                count, totalSpentFormatted, totalGrossFormatted, totalSavingsFormatted,
                avgFormatted, statusText, badgeColor, accentColor,
                strongAccent, brandTint, brandBorder,
                discountOptionsHtml: this.buildDiscountOptionsHtml(discountCodes),
                topProduct, topProductTitle, topProductSub
            });
            this.bindPanelEvents();
        }
        return true;
    },

    buildDiscountOptionsHtml(discountCodes) {
        let html = `
            <option value="all" ${AppState.filter.discount === 'all' ? 'selected' : ''}>Todos los pedidos</option>
            <option value="with_discount" ${AppState.filter.discount === 'with_discount' ? 'selected' : ''}>Con cualquier descuento</option>
            <option value="without_discount" ${AppState.filter.discount === 'without_discount' ? 'selected' : ''}>Sin descuento</option>
        `;
        discountCodes.forEach(code => {
            html += `<option value="${SafeHtml.escape(code)}" ${AppState.filter.discount === code ? 'selected' : ''}>${SafeHtml.escape(code)}</option>`;
        });
        return html;
    },

    renderLoadingHtml() {
            return `
                <div style="display: flex; gap: 20px; flex-wrap: wrap; align-items: center; width: 100%;">
                    <div style="flex: 1; min-width: 100px;">
                        <span style="font-size: 11px; color: #70647a; display: block; font-weight: 500; text-transform: uppercase;">Órdenes</span>
                        <div style="height: 22px; width: 50px; background: #e0e0e0; border-radius: 4px;"></div>
                    </div>
                    <div style="flex: 1; min-width: 130px;">
                        <span style="font-size: 11px; color: #70647a; display: block; font-weight: 500; text-transform: uppercase;">Total Gastado</span>
                        <div style="height: 22px; width: 100px; background: #e0e0e0; border-radius: 4px;"></div>
                    </div>
                    <div style="flex: 1; min-width: 130px;">
                        <span style="font-size: 11px; color: #70647a; display: block; font-weight: 500; text-transform: uppercase;">Sin Descuento</span>
                        <div style="height: 22px; width: 100px; background: #e0e0e0; border-radius: 4px;"></div>
                    </div>
                    <div style="flex: 1; min-width: 130px;">
                        <span style="font-size: 11px; color: #2e7d32; display: block; font-weight: 600; text-transform: uppercase;">Total Ahorrado 🎉</span>
                        <div style="height: 22px; width: 100px; background: #e0e0e0; border-radius: 4px;"></div>
                    </div>
                    <div>
                        <span style="font-size: 10px; background: #e0e0e0; color: #555; padding: 4px 8px; border-radius: 6px; font-weight: 600;">Cargando...</span>
                    </div>
                </div>
            `;
    },

    renderDashboardHtml({ count, totalSpentFormatted, totalGrossFormatted, totalSavingsFormatted, avgFormatted, statusText, badgeColor, accentColor, strongAccent, brandTint, brandBorder, discountOptionsHtml, topProduct, topProductTitle, topProductSub }) {
            return `
                <div style="display: flex; flex-direction: column; gap: 12px; width: 100%;">
                    <div id="shopify-panel-stats" style="display: flex; gap: 14px; flex-wrap: wrap; align-items: center; justify-content: center; width: 100%;">
                        <div id="shopify-stat-card-orders" style="min-width: 90px; background: ${brandTint}; border: 1px solid ${brandBorder}; border-radius: 10px; padding: 6px 10px;">
                            <span style="font-size: 11px; color: ${strongAccent}; display: flex; align-items: center; gap: 4px; font-weight: 700; text-transform: uppercase;">
                                ${SVG_ICONS.boxes} Órdenes
                            </span>
                            <span id="shopify-stat-count" style="font-size: 17px; font-weight: 700; color: ${strongAccent};">${count}</span>
                        </div>
                        <div id="shopify-stat-card-total" style="min-width: 140px; background: linear-gradient(135deg, ${accentColor} 0%, ${strongAccent} 100%); border: 1px solid ${accentColor}; border-radius: 10px; padding: 6px 10px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);">
                            <span style="font-size: 11px; color: #ffffff; display: flex; align-items: center; gap: 4px; font-weight: 700; text-transform: uppercase;">
                                ${SVG_ICONS.wallet} Total Gastado
                            </span>
                            <span id="shopify-stat-total" style="font-size: 19px; font-weight: 800; color: #ffffff;">${totalSpentFormatted}</span>
                        </div>
                        <div id="shopify-stat-card-gross" style="min-width: 120px; background: #f5f5f5; border: 1px solid #e0e0e0; border-radius: 10px; padding: 6px 10px;">
                            <span style="font-size: 11px; color: #555555; display: flex; align-items: center; gap: 4px; font-weight: 700; text-transform: uppercase;">
                                ${SVG_ICONS.receipt} Sin Descuento
                            </span>
                            <span id="shopify-stat-gross" style="font-size: 17px; font-weight: 700; color: #555555;">${totalGrossFormatted}</span>
                        </div>
                        <div id="shopify-stat-card-savings" style="min-width: 120px; background: #e9f7ef; border: 1px solid #c8ecd8; border-radius: 10px; padding: 6px 10px;">
                            <span style="font-size: 11px; color: #2e7d32; display: flex; align-items: center; gap: 4px; font-weight: 700; text-transform: uppercase;">
                                ${SVG_ICONS.piggy} Total Ahorrado
                            </span>
                            <span id="shopify-stat-savings" style="font-size: 17px; font-weight: 700; color: #2e7d32;">${totalSavingsFormatted}</span>
                        </div>
                        <div id="shopify-stat-card-avg" style="min-width: 110px; background: ${brandTint}; border: 1px solid ${brandBorder}; border-radius: 10px; padding: 6px 10px;">
                            <span style="font-size: 11px; color: ${strongAccent}; display: flex; align-items: center; gap: 4px; font-weight: 700; text-transform: uppercase;">
                                ${SVG_ICONS.chart} Promedio
                            </span>
                            <span id="shopify-stat-avg" style="font-size: 17px; font-weight: 700; color: ${strongAccent};">${avgFormatted}</span>
                        </div>
                        <div id="shopify-stat-card-topprod" style="min-width: 150px; background: #fff8e1; border: 1px solid #fef3c7; border-radius: 10px; padding: 6px 10px;">
                            <span style="font-size: 11px; color: #b45309; display: flex; align-items: center; gap: 4px; font-weight: 700; text-transform: uppercase;">
                                ${SVG_ICONS.trophy} Más Comprado
                            </span>
                            <div style="display: flex; align-items: center; gap: 6px; margin-top: 2px;">
                                ${topProduct?.imageUrl ? `<img src="${SafeHtml.escapeUrl(topProduct.imageUrl)}" style="width: 22px; height: 22px; border-radius: 4px; object-fit: cover;" />` : ''}
                                <div>
                                    <span id="shopify-stat-topprod-title" style="font-size: 13px; font-weight: 700; color: #b45309; display: block; line-height: 1.1;" title="${SafeHtml.escape(topProduct?.title || '')}">${SafeHtml.escape(topProductTitle)}</span>
                                    <span id="shopify-stat-topprod-sub" style="font-size: 10px; color: #b45309; opacity: 0.75; font-weight: 500;">${topProductSub}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div id="shopify-panel-actions" style="display: flex; gap: 8px; align-items: center; justify-content: center; flex-wrap: wrap; width: 100%;">
                        <span id="shopify-stat-badge" style="font-size: 12px; background: ${badgeColor}; color: #fff; padding: 6px 12px; border-radius: 6px; font-weight: 500; display: inline-flex; align-items: center; gap: 6px; line-height: 1.25;">
                            ${statusText}
                        </span>
                        ${(DomQuery.getPaginationButton() || AppState.sync.hasMorePagesDetected) && !AppState.sync.isAutoLoadingAll ? `
                            <button id="shopify-btn-load-all" style="padding: 6px 12px !important; border-radius: 6px !important; border: 1px solid #e4e4e7 !important; background: #ffffff !important; background-color: #ffffff !important; color: #09090b !important; font-size: 12px !important; font-weight: 500 !important; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 1px 2px rgba(0,0,0,0.04) !important;">
                                ${SVG_ICONS.cloudDown} Cargar todos
                            </button>
                        ` : ''}
                        ${AppState.sync.userStoppedSync ? `
                            <button id="shopify-btn-resume-sync" style="padding: 6px 12px !important; border-radius: 6px !important; border: 1px solid ${accentColor} !important; background: ${accentColor} !important; background-color: ${accentColor} !important; color: #ffffff !important; font-size: 12px !important; font-weight: 600 !important; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 1px 2px rgba(0,0,0,0.05) !important;">
                                ${SVG_ICONS.refresh} Reanudar
                            </button>
                        ` : ''}
                        ${!AppState.sync.isSyncingDetails && !AppState.sync.isAutoLoadingAll && !AppState.sync.userStoppedSync ? `
                            <button id="shopify-btn-force-refresh" style="padding: 6px 12px !important; border-radius: 6px !important; border: 1px solid ${accentColor} !important; background: ${accentColor} !important; background-color: ${accentColor} !important; color: #ffffff !important; font-size: 12px !important; font-weight: 600 !important; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 1px 2px rgba(0,0,0,0.05) !important;">
                                ${SVG_ICONS.refresh} Actualizar
                            </button>
                        ` : ''}
                        ${(AppState.sync.isSyncingDetails || AppState.sync.isAutoLoadingAll) && !AppState.sync.userStoppedSync ? `
                            <button id="shopify-btn-stop-sync" style="padding: 6px 12px !important; border-radius: 6px !important; border: 1px solid #fecaca !important; background: #fef2f2 !important; background-color: #fef2f2 !important; color: #dc2626 !important; font-size: 12px !important; font-weight: 500 !important; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;">
                                ${SVG_ICONS.trash} Detener
                            </button>
                        ` : ''}
                        <button id="shopify-btn-open-modal" style="padding: 6px 12px !important; border-radius: 6px !important; border: 1px solid #e4e4e7 !important; background: #ffffff !important; background-color: #ffffff !important; color: ${accentColor} !important; font-size: 12px !important; font-weight: 600 !important; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 1px 2px rgba(0,0,0,0.04) !important;">
                            ${SVG_ICONS.trophy} Ver Reporte Completo
                        </button>
                        <button id="shopify-btn-clear-storage" style="padding: 6px 12px !important; border-radius: 6px !important; border: 1px solid #fecaca !important; background: #ffffff !important; background-color: #ffffff !important; color: #dc2626 !important; font-size: 12px !important; font-weight: 500 !important; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 1px 2px rgba(0,0,0,0.04) !important;">
                            ${SVG_ICONS.trash} Borrar memoria
                        </button>
                    </div>
                </div>

                <!-- Controles de Filtros de Fecha, Descuento y Navegación Rápida -->
                <div id="shopify-panel-filters" style="display: flex; gap: 12px; flex-wrap: wrap; align-items: center; justify-content: center; border-top: 1px solid #f0ecf4; padding-top: 12px;">
                    <div style="display: flex; gap: 12px; align-items: center; flex-wrap: wrap;">
                        <div style="display: flex; gap: 6px; align-items: center;">
                            <span style="font-size: 12px; font-weight: 600; color: #4a3e56; display: flex; align-items: center; gap: 4px;">
                                ${SVG_ICONS.calendar} Fecha:
                            </span>
                            <select id="shopify-filter-mode-select" style="padding: 5px 8px; border-radius: 6px; border: 1px solid #ccc; font-size: 11px; font-family: inherit; background: #fff; cursor: pointer;">
                                <option value="all" ${AppState.filter.mode === 'all' ? 'selected' : ''}>Todas</option>
                                <option value="month" ${AppState.filter.mode === 'month' ? 'selected' : ''}>Este mes</option>
                                <option value="year" ${AppState.filter.mode === 'year' ? 'selected' : ''}>Este año</option>
                                <option value="custom" ${AppState.filter.mode === 'custom' ? 'selected' : ''}>Personalizado</option>
                            </select>

                            <div id="shopify-custom-date-container" style="display: ${AppState.filter.mode === 'custom' ? 'inline-flex' : 'none'}; gap: 4px; align-items: center;">
                                <input type="date" id="shopify-date-start" value="${AppState.filter.startDate}" style="padding: 3px 6px; border-radius: 6px; border: 1px solid #ccc; font-size: 11px;">
                                <span style="font-size: 11px; color: #666;">a</span>
                                <input type="date" id="shopify-date-end" value="${AppState.filter.endDate}" style="padding: 3px 6px; border-radius: 6px; border: 1px solid #ccc; font-size: 11px;">
                            </div>
                        </div>

                        <div style="display: flex; gap: 6px; align-items: center;">
                            <span style="font-size: 12px; font-weight: 600; color: #4a3e56; display: flex; align-items: center; gap: 4px;">
                                ${SVG_ICONS.tags} Descuentos:
                            </span>
                            <select id="shopify-filter-discount-select" style="padding: 5px 8px; border-radius: 6px; border: 1px solid #ccc; font-size: 11px; font-family: inherit; background: #fff; cursor: pointer;">
                                ${discountOptionsHtml}
                            </select>
                        </div>
                    </div>

                    <div style="display: flex; gap: 8px; align-items: center;">
                        <button id="shopify-btn-first-order-panel" style="padding: 5px 10px; border-radius: 20px; border: 1px solid ${accentColor}; background: ${brandTint}; color: #16081e; font-size: 11px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 5px;">
                            ${SVG_ICONS.arrowUp} Pedido más reciente
                        </button>
                        <button id="shopify-btn-last-order-panel" style="padding: 5px 10px; border-radius: 20px; border: 1px solid ${accentColor}; background: ${brandTint}; color: #16081e; font-size: 11px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 5px;">
                            ${SVG_ICONS.arrowDown} Pedido más antiguo
                        </button>
                    </div>
                </div>
            `;
    },

    bindPanelEvents() {
            const selectEl = document.getElementById('shopify-filter-mode-select');
            if (selectEl) {
                selectEl.onchange = (e) => {
                    AppState.filter.mode = e.target.value;
                    const dateContainer = document.getElementById('shopify-custom-date-container');
                    if (dateContainer) {
                        dateContainer.style.display = AppState.filter.mode === 'custom' ? 'inline-flex' : 'none';
                    }
                    AppController.updateDashboard();
                };
            }

            const discountSelectEl = document.getElementById('shopify-filter-discount-select');
            if (discountSelectEl) {
                discountSelectEl.onchange = (e) => {
                    AppState.filter.discount = e.target.value;
                    AppController.updateDashboard();
                };
            }

            const startEl = document.getElementById('shopify-date-start');
            if (startEl) {
                startEl.onchange = (e) => {
                    AppState.filter.startDate = e.target.value;
                    AppController.updateDashboard();
                };
            }

            const endEl = document.getElementById('shopify-date-end');
            if (endEl) {
                endEl.onchange = (e) => {
                    AppState.filter.endDate = e.target.value;
                    AppController.updateDashboard();
                };
            }

            const btnFirst = document.getElementById('shopify-btn-first-order-panel');
            if (btnFirst) btnFirst.onclick = () => OrderSyncService.scrollToOrder('first');

            const btnLast = document.getElementById('shopify-btn-last-order-panel');
            if (btnLast) btnLast.onclick = () => OrderSyncService.scrollToOrder('last');

            const btnOpenModal = document.getElementById('shopify-btn-open-modal');
            if (btnOpenModal) btnOpenModal.onclick = () => AnalyticsModalView.openAnalyticsModal(OrderFilterService.getFilteredOrdersMap());

            const topProdCard = document.getElementById('shopify-stat-card-topprod');
            if (topProdCard) {
                topProdCard.style.cursor = 'pointer';
                topProdCard.onclick = () => AnalyticsModalView.openAnalyticsModal(OrderFilterService.getFilteredOrdersMap());
            }

            const btnLoadAll = document.getElementById('shopify-btn-load-all');
            if (btnLoadAll) {
                btnLoadAll.onclick = () => {
                    AppState.resumeSync();
                    OrderSyncService.loadAllOrders(false, true);
                };
            }

            const btnResumeSync = document.getElementById('shopify-btn-resume-sync');
            if (btnResumeSync) {
                btnResumeSync.onclick = () => {
                    AppState.resumeSync();
                    AppController.updateDashboard(true);
                    OrderSyncService.syncMissingOrderDetails(null, true);
                };
            }

            const btnStopSync = document.getElementById('shopify-btn-stop-sync');
            if (btnStopSync) {
                btnStopSync.onclick = () => {
                    AppState.stopSync();
                    deps.repository.clearSyncProgress();
                    AppController.updateDashboard(true);
                    Logger.logAnalytics('🛑 Sincronización detenida por el usuario.');
                };
            }

            const btnForceRefresh = document.getElementById('shopify-btn-force-refresh');
            if (btnForceRefresh) {
                btnForceRefresh.onclick = async () => {
                    AppState.resumeSync();
                    AppState.sync.isSyncingDetails = false;
                    AppState.sync.pendingSyncTotal = 0;
                    AppState.sync.pendingSyncCurrent = 0;
                    let currentOrders = deps.repository.getAll();
                    for (const k in currentOrders) {
                        if (currentOrders[k]) {
                            currentOrders[k].detailFetched = false;
                            currentOrders[k].verifiedNoDiscount = false;
                            currentOrders[k].syncAttempts = 0;
                        }
                    }
                    deps.repository.save(currentOrders);
                    AppController.updateDashboard(true);

                    await OrderSyncService.loadAllOrders(false, true);
                    AppController.updateDashboard(true);
                };
            }

            const btnClearStorage = document.getElementById('shopify-btn-clear-storage');
            if (btnClearStorage) {
                btnClearStorage.onclick = () => ClearStorageDialog.askClearStorage();
            }
    },

    renderNavFloatingButtons() {
        if (document.getElementById('shopify-nav-floating-container')) return;

        const themeColor = DomQuery.getBrandColor();
        const container = document.createElement('div');
        container.id = 'shopify-nav-floating-container';
        container.style.cssText = `
            position: fixed;
            bottom: 25px;
            right: 25px;
            display: flex;
            flex-direction: column;
            gap: 10px;
            z-index: 99999;
        `;

        const btnTop = document.createElement('button');
        btnTop.id = 'shopify-scroll-top-btn';
        btnTop.innerHTML = '⬆️ Pedido más reciente';
        btnTop.style.cssText = `
            background: #ffffff;
            color: #16081e;
            border: 2px solid ${themeColor};
            padding: 8px 14px;
            border-radius: 30px;
            font-family: 'Poppins', sans-serif;
            font-weight: 600;
            font-size: 12px;
            cursor: pointer;
            box-shadow: 0 4px 14px rgba(0,0,0,0.15);
            transition: transform 0.2s ease, box-shadow 0.2s ease;
        `;
        btnTop.onclick = () => OrderSyncService.scrollToOrder('first');

        const btnBottom = document.createElement('button');
        btnBottom.id = 'shopify-scroll-bottom-btn';
        btnBottom.innerHTML = '⬇️ Pedido más antiguo';
        btnBottom.style.cssText = `
            background: #ffffff;
            color: #16081e;
            border: 2px solid ${themeColor};
            padding: 8px 14px;
            border-radius: 30px;
            font-family: 'Poppins', sans-serif;
            font-weight: 600;
            font-size: 12px;
            cursor: pointer;
            box-shadow: 0 4px 14px rgba(0,0,0,0.15);
            transition: transform 0.2s ease, box-shadow 0.2s ease;
        `;
        btnBottom.onclick = () => OrderSyncService.scrollToOrder('last');

        container.appendChild(btnTop);
        container.appendChild(btnBottom);
        document.body.appendChild(container);
    },

    injectDatesIntoDOM() {
        const ordersMap = deps.repository.getAll();
        const articles = Array.from(document.querySelectorAll('article'));
        const totalAllOrders = Object.keys(ordersMap).length || articles.length;

        articles.forEach((article, index) => {
            const orderId = DomQuery.extractOrderIdFromArticle(article);
            if (orderId && ordersMap[orderId]) {
                const orderInfo = ordersMap[orderId];
                const formattedDate = orderInfo.date ? DateFormatter.formatOrderDate(orderInfo.date) : '';
                const discountCode = orderInfo.discountCode ? ` · ${SVG_ICONS.tagInline} ${SafeHtml.escape(orderInfo.discountCode)}` : '';

                // Número consecutivo de pedido: #547 para el más reciente de arriba, descendiendo hasta #1
                const orderIndexNum = totalAllOrders - index;
                const indexPrefix = orderIndexNum > 0 ? `#${orderIndexNum} · ` : '';

                // Buscar el span interno exacto que contiene "#CJ..." y el monto
                const spans = Array.from(article.querySelectorAll('span'));
                const subSpan = spans.find(span => {
                    const text = span.textContent || '';
                    return text.includes(orderId) && (text.includes('COP') || text.includes('$') || text.includes('·'));
                });

                if (subSpan) {
                    // Prepend del número correlativo #X si no existe
                    let existingIndexBadge = subSpan.querySelector('.shopify-order-index-badge');
                    if (existingIndexBadge) {
                        if (existingIndexBadge.textContent !== indexPrefix) {
                            existingIndexBadge.textContent = indexPrefix;
                        }
                    } else if (indexPrefix) {
                        const indexBadge = document.createElement('span');
                        indexBadge.className = 'shopify-order-index-badge';
                        indexBadge.style.cssText = `
                            color: inherit;
                            font-weight: inherit;
                            font-size: inherit;
                            display: inline;
                        `;
                        indexBadge.textContent = indexPrefix;
                        subSpan.insertBefore(indexBadge, subSpan.firstChild);
                    }

                    // Inyección de la fecha y descuento heredando el mismo color de texto nativo
                    let existingBadge = subSpan.querySelector('.shopify-order-date-badge');
                    const badgeText = `${discountCode}${formattedDate ? ` · ${formattedDate}` : ''}`;

                    if (badgeText) {
                        if (existingBadge) {
                            if (existingBadge.innerHTML !== badgeText) {
                                existingBadge.innerHTML = badgeText;
                            }
                        } else {
                            const badge = document.createElement('span');
                            badge.className = 'shopify-order-date-badge';
                            badge.style.cssText = `
                                color: inherit;
                                font-weight: inherit;
                                font-size: inherit;
                                opacity: 0.9;
                                display: inline;
                            `;
                            badge.innerHTML = badgeText;
                            subSpan.appendChild(badge);
                        }
                    }
                }

                // Contenedor interno para notas y medio de pago colocado justo debajo del texto de resumen de la orden (subSpan)
                const targetCardBox = subSpan ? subSpan.parentElement : (article.querySelector('h2')?.parentElement || article.firstElementChild || article);

                let extraBadgesContainer = article.querySelector('.shopify-order-extra-badges');
                if ((orderInfo.note || orderInfo.paymentMethod) && !extraBadgesContainer) {
                    extraBadgesContainer = document.createElement('div');
                    extraBadgesContainer.className = 'shopify-order-extra-badges';
                    extraBadgesContainer.style.cssText = `
                        margin-top: 6px;
                        margin-bottom: 4px;
                        display: flex;
                        flex-wrap: wrap;
                        gap: 6px;
                        align-items: center;
                        width: 100%;
                    `;
                    targetCardBox.appendChild(extraBadgesContainer);
                }

                // Inyección o limpieza de la etiqueta de nota de pedido
                if (extraBadgesContainer) {
                    let existingNoteBadge = extraBadgesContainer.querySelector('.shopify-order-note-badge');
                    if (orderInfo.note) {
                        if (existingNoteBadge) {
                            if (existingNoteBadge.getAttribute('data-note') !== orderInfo.note) {
                                existingNoteBadge.setAttribute('data-note', orderInfo.note);
                                existingNoteBadge.innerHTML = `${SVG_ICONS.note} <strong>Nota:</strong> ${SafeHtml.escape(orderInfo.note)}`;
                            }
                        } else {
                            const noteBadge = document.createElement('div');
                            noteBadge.className = 'shopify-order-note-badge';
                            noteBadge.setAttribute('data-note', orderInfo.note);
                            noteBadge.style.cssText = `
                                font-size: 11px;
                                background: #fff8e1;
                                color: #b45309;
                                padding: 3px 8px;
                                border-radius: 6px;
                                font-weight: 500;
                                display: inline-flex;
                                align-items: center;
                                gap: 4px;
                                border: 1px solid #fef3c7;
                                width: fit-content;
                            `;
                            noteBadge.innerHTML = `${SVG_ICONS.note} <strong>Nota:</strong> ${SafeHtml.escape(orderInfo.note)}`;
                            extraBadgesContainer.appendChild(noteBadge);
                        }
                    } else if (existingNoteBadge) {
                        existingNoteBadge.remove();
                    }

                    // Inyección o limpieza de la etiqueta de medio de pago
                    let existingPaymentBadge = extraBadgesContainer.querySelector('.shopify-order-payment-badge');
                    if (orderInfo.paymentMethod) {
                        if (existingPaymentBadge) {
                            if (existingPaymentBadge.getAttribute('data-payment') !== orderInfo.paymentMethod) {
                                existingPaymentBadge.setAttribute('data-payment', orderInfo.paymentMethod);
                                existingPaymentBadge.innerHTML = `${SVG_ICONS.card} <strong>Pago:</strong> ${SafeHtml.escape(orderInfo.paymentMethod)}`;
                            }
                        } else {
                            const paymentBadge = document.createElement('div');
                            paymentBadge.className = 'shopify-order-payment-badge';
                            paymentBadge.setAttribute('data-payment', orderInfo.paymentMethod);
                            paymentBadge.style.cssText = `
                                font-size: 11px;
                                background: #eff6ff;
                                color: #1d4ed8;
                                padding: 3px 8px;
                                border-radius: 6px;
                                font-weight: 500;
                                display: inline-flex;
                                align-items: center;
                                gap: 4px;
                                border: 1px solid #dbeafe;
                                width: fit-content;
                            `;
                            paymentBadge.innerHTML = `${SVG_ICONS.card} <strong>Pago:</strong> ${SafeHtml.escape(orderInfo.paymentMethod)}`;
                            extraBadgesContainer.appendChild(paymentBadge);
                        }
                    } else if (existingPaymentBadge) {
                        existingPaymentBadge.remove();
                    }

                    if (extraBadgesContainer.children.length === 0) {
                        extraBadgesContainer.remove();
                    }
                }
            }
        });
    },

    applyDOMDateFilter(filteredOrderIds) {
        const filterSet = new Set(filteredOrderIds);
        const articles = document.querySelectorAll('article');
        let visibleCount = 0;

        articles.forEach(article => {
            const orderId = DomQuery.extractOrderIdFromArticle(article);
            if (orderId) {
                if (AppState.filter.mode === 'all' && AppState.filter.discount === 'all') {
                    article.style.display = '';
                    visibleCount++;
                } else {
                    if (filterSet.has(orderId)) {
                        article.style.display = '';
                        visibleCount++;
                    } else {
                        article.style.display = 'none';
                    }
                }
            }
        });

        let emptyNotice = document.getElementById('shopify-empty-filter-notice');
        if (visibleCount === 0 && (AppState.filter.mode !== 'all' || AppState.filter.discount !== 'all')) {
            if (!emptyNotice) {
                emptyNotice = document.createElement('div');
                emptyNotice.id = 'shopify-empty-filter-notice';
                emptyNotice.style.cssText = `
                    margin-top: 20px;
                    padding: 24px;
                    background: #ffffff;
                    border: 1px dashed #cccccc;
                    border-radius: 12px;
                    text-align: center;
                    color: #70647a;
                    font-family: 'Poppins', sans-serif;
                `;
                emptyNotice.innerHTML = `
                    <span style="font-size: 24px; display: block; margin-bottom: 8px;">🔍</span>
                    <strong style="color: #16081e; font-size: 14px;">No hay pedidos en pantalla que coincidan con este filtro.</strong>
                    <span style="display: block; font-size: 12px; margin-top: 4px;">Selecciona "Todas" o cambia el rango de fechas. Si tienes pedidos antiguos, haz clic en "Cargar todos".</span>
                `;
                const panel = document.getElementById('shopify-top-analytics-panel');
                if (panel && panel.parentNode) {
                    panel.parentNode.insertBefore(emptyNotice, panel.nextSibling);
                }
            } else {
                emptyNotice.style.display = 'block';
            }
        } else if (emptyNotice) {
            emptyNotice.style.display = 'none';
        }
    }

    };

    const AnalyticsModalView = {
    // Vista del reporte: constructores puros por sección + orquestación y eventos
    openAnalyticsModal(ordersMap, activeSortMode = 'quantity') {
        let modal = document.getElementById('shopify-analytics-modal');
        if (modal) modal.remove();

        const currentSortMode = activeSortMode || 'quantity';
        const topProductsList = OrderAnalytics.getTopProducts(ordersMap, currentSortMode);
        const discountBreakdown = OrderAnalytics.getDiscountBreakdown(ordersMap);
        const paymentBreakdown = OrderAnalytics.getPaymentBreakdown(ordersMap);

        modal = document.createElement('div');
        modal.id = 'shopify-analytics-modal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(15, 7, 26, 0.75);
            backdrop-filter: blur(8px);
            z-index: 999999;
            display: flex;
            align-items: center;
            justify-content: center;
            box-sizing: border-box;
            padding: 24px;
        `;

        modal.innerHTML = this.renderModalHtml({
            top10RowsHtml: this.renderProductRowsHtml(topProductsList),
            discountRowsHtml: this.renderDiscountRowsHtml(discountBreakdown),
            paymentRowsHtml: this.renderPaymentRowsHtml(paymentBreakdown),
            currentSortMode
        });
        document.body.appendChild(modal);
        this.bindModalEvents(modal, ordersMap, currentSortMode);
    },
    renderProductRowsHtml(topProductsList) {
        let top10RowsHtml = '';
        if (topProductsList.length === 0) {
            top10RowsHtml = `<tr><td colspan="5" style="padding: 20px; text-align: center; color: #70647a;">Cargando/sin datos de productos...</td></tr>`;
        } else {
            topProductsList.forEach((p, idx) => {
                const safeProductUrl = SafeHtml.escapeUrl(p.url);
                const titleHtml = safeProductUrl ? `
                    <a href="${safeProductUrl}" target="_blank" rel="noopener noreferrer" style="font-weight: 600; font-size: 13px; color: #9333ea; text-decoration: none; display: inline-flex; align-items: center; gap: 4px; transition: color 0.2s ease;" onmouseover="this.style.textDecoration='underline'; this.style.color='#6b21a8';" onmouseout="this.style.textDecoration='none'; this.style.color='#9333ea';">
                        ${SafeHtml.escape(p.title)} <span style="font-size: 11px; opacity: 0.8;">🔗</span>
                    </a>
                ` : `<span style="font-weight: 600; font-size: 13px; color: #16081e;">${SafeHtml.escape(p.title)}</span>`;

                const imgHtml = SafeHtml.escapeUrl(p.imageUrl) ? `<img src="${SafeHtml.escapeUrl(p.imageUrl)}" style="width: 36px; height: 36px; object-fit: cover; border-radius: 6px; border: 1px solid #e2d8ee;">` : `<div style="width: 36px; height: 36px; background: #f0ecf4; border-radius: 6px; display: flex; align-items: center; justify-content: center; font-size: 14px;">🛍️</div>`;

                let priceHistoryHtml = '';
                if (p.hasPriceVariation) {
                    const diff = p.maxPrice - p.minPrice;
                    const diffStr = CurrencyFormatter.format(diff);
                    const pct = p.minPrice > 0 ? ((diff / p.minPrice) * 100).toFixed(1) : null;
                    priceHistoryHtml = `<span style="font-size: 11px; font-weight: 700; color: #b45309; white-space: nowrap;">📈 ${CurrencyFormatter.format(p.minPrice)} – ${CurrencyFormatter.format(p.maxPrice)} ${pct ? `(+${diffStr} / +${pct}%)` : ''} <span style="color: #70647a; font-weight: 500;">/ und.</span></span>`;
                } else if (p.minPrice > 0) {
                    priceHistoryHtml = `<span style="font-size: 11px; font-weight: 700; color: #16081e; white-space: nowrap;">${CurrencyFormatter.format(p.minPrice)} <span style="color: #70647a; font-weight: 500;">/ und.</span></span>`;
                } else {
                    priceHistoryHtml = `<span style="font-size: 11px; color: #70647a;">–</span>`;
                }
                const periodChipHtml = p.dateRangeStr ? `<span style="font-size: 10px; color: #70647a; background: #f8f5fb; border: 1px solid #e9ddf5; padding: 2px 8px; border-radius: 10px; white-space: nowrap;">📅 ${SafeHtml.escape(p.dateRangeStr)}</span>` : '';

                const histEntries = Array.isArray(p.history) ? p.history : [];
                const conDescCount = histEntries.filter(h => h.discountAmount > 0).length;
                const sinDescCount = histEntries.length - conDescCount;
                let discountChipHtml = '';
                if (histEntries.length > 0) {
                    if (conDescCount > 0 && sinDescCount > 0) {
                        discountChipHtml = `<span style="font-size: 10px; font-weight: 600; color: #b45309; background: #fef3c7; border: 1px solid #fde68a; padding: 2px 8px; border-radius: 10px; white-space: nowrap;">🎁 Con desc. ${conDescCount} · Sin desc. ${sinDescCount}</span>`;
                    } else if (conDescCount > 0) {
                        discountChipHtml = `<span style="font-size: 10px; font-weight: 600; color: #b45309; background: #fef3c7; border: 1px solid #fde68a; padding: 2px 8px; border-radius: 10px; white-space: nowrap;">🎁 Con desc. en ${conDescCount} ${conDescCount === 1 ? 'compra' : 'compras'}</span>`;
                    } else {
                        discountChipHtml = `<span style="font-size: 10px; font-weight: 600; color: #94a3b8; background: #f1f5f9; border: 1px solid #e2e8f0; padding: 2px 8px; border-radius: 10px; white-space: nowrap;">Sin descuento</span>`;
                    }
                }

                let variantBadgeHtml = '';
                if (Array.isArray(p.variantList) && p.variantList.length > 0) {
                    const hasNonStandard = p.variantList.some(v => v.name !== 'Estándar');
                    if (hasNonStandard || p.variantList.length > 1) {
                        const itemsHtml = p.variantList.map(v => {
                            const orderLabel = v.ordersCount === 1 ? '1 compra' : `${v.ordersCount} compras`;
                            return `<span style="display: inline-flex; align-items: center; gap: 4px; background: #faf5ff; border: 1px solid #f3e8ff; border-radius: 8px; padding: 3px 8px; font-size: 11px; color: #4a3e56; white-space: nowrap;">🎨 <strong style="color: #6b21a8;">${SafeHtml.escape(v.name)}</strong> · ${v.quantity} und. · ${orderLabel} · ${CurrencyFormatter.format(v.totalSpent)}</span>`;
                        }).join('');

                        variantBadgeHtml = `
                            <div style="margin-top: 6px; padding: 6px 10px; background: #fcf9fe; border: 1px solid #f0e6f7; border-radius: 8px; font-size: 11px; color: #4a3e56; text-align: left;">
                                <div style="font-weight: 700; color: #7e22ce; margin-bottom: 4px;">🎨 Desglose por Variante (${p.variantList.length}):</div>
                                <div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: center;">${itemsHtml}</div>
                            </div>
                        `;
                    }
                }

                const historyRowId = `shopify-history-row-${idx}`;
                const grouped = (Array.isArray(p.groupedHistory) && p.groupedHistory.length > 0) ? p.groupedHistory : null;
                let historySubRowHtml = '';
                if (grouped) {
                    // Generar resumen exclusivo de Cambios de Precio BASE (unitPriceGross: precio de catálogo del producto sin cupones)
                    const priceChanges = [];
                    for (let gIdx = 0; gIdx < grouped.length - 1; gIdx++) {
                        const cur = grouped[gIdx];
                        const next = grouped[gIdx + 1];
                        const curBasePrice = cur.unitPriceGross || cur.unitPricePaid;
                        const nextBasePrice = next.unitPriceGross || next.unitPricePaid;
                        const eps = 0.005;
                        if (Math.abs(nextBasePrice - curBasePrice) > eps) {
                            const diff = Math.abs(nextBasePrice - curBasePrice);
                            const isUp = nextBasePrice > curBasePrice;
                            const pct = curBasePrice > 0 ? ((diff / curBasePrice) * 100).toFixed(1) : '0';
                            const dateFrom = cur.dates.map(d => DateFormatter.formatDateShort(d)).filter(Boolean)[0] || 'Periodo anterior';
                            const dateTo = next.dates.map(d => DateFormatter.formatDateShort(d)).filter(Boolean)[0] || 'Periodo posterior';
                            const curVariants = Array.isArray(cur.variantNames) && cur.variantNames.length > 0 ? cur.variantNames.join(', ') : 'Estándar';
                            const nextVariants = Array.isArray(next.variantNames) && next.variantNames.length > 0 ? next.variantNames.join(', ') : 'Estándar';

                            priceChanges.push({
                                isUp,
                                curPrice: curBasePrice,
                                nextPrice: nextBasePrice,
                                curPaid: cur.unitPricePaid,
                                nextPaid: next.unitPricePaid,
                                curDiscount: cur.discountAmount > 0,
                                nextDiscount: next.discountAmount > 0,
                                curVariants,
                                nextVariants,
                                diff,
                                pct,
                                dateFrom,
                                dateTo
                            });
                        }
                    }

                    let priceChangesSummaryHtml = '';
                    if (priceChanges.length === 0) {
                        priceChangesSummaryHtml = `
                            <div style="padding: 10px 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; font-size: 11px; color: #64748b; margin-bottom: 14px; text-align: center;">
                                🔒 El precio de este producto se ha mantenido constante (${CurrencyFormatter.format(grouped[0].unitPricePaid)} / und.) a lo largo de todas tus compras.
                            </div>
                        `;
                    } else {
                        const changeRowsHtml = priceChanges.map(ch => {
                            const color = ch.isUp ? '#c2410c' : '#15803d';
                            const bg = ch.isUp ? '#fff7ed' : '#f0fdf4';
                            const border = ch.isUp ? '#ffedd5' : '#dcfce7';
                            const icon = ch.isUp ? '📈' : '📉';
                            const label = ch.isUp ? 'Precio de catálogo subió' : 'Precio de catálogo bajó';
                            const sign = ch.isUp ? '+' : '-';
                            const variantTag = (ch.curVariants !== 'Estándar' || ch.nextVariants !== 'Estándar')
                                ? `<span style="font-size: 10px; color: #6b21a8; background: #faf5ff; border: 1px solid #f3e8ff; padding: 1px 6px; border-radius: 4px; font-weight: 600;">🎨 ${ch.curVariants === ch.nextVariants ? SafeHtml.escape(ch.curVariants) : `${SafeHtml.escape(ch.curVariants)} ➔ ${SafeHtml.escape(ch.nextVariants)}`}</span>`
                                : '';

                            return `
                                <div style="display: flex; align-items: center; justify-content: space-between; padding: 8px 12px; background: ${bg}; border: 1px solid ${border}; border-radius: 8px; font-size: 11px; margin-bottom: 4px; gap: 8px; flex-wrap: wrap;">
                                    <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                                        <span>${icon}</span>
                                        ${variantTag}
                                        <span style="font-weight: 700; color: ${color};">${label}: ${CurrencyFormatter.format(ch.curPrice)} ➔ ${CurrencyFormatter.format(ch.nextPrice)} / und.</span>
                                        <span style="color: #64748b; font-weight: 500;">(alrededor de ${ch.dateTo})</span>
                                    </div>
                                    <span style="font-weight: 800; color: ${color}; background: #ffffff; padding: 2px 8px; border-radius: 6px; border: 1px solid ${border}; white-space: nowrap;">
                                        ${sign}${CurrencyFormatter.format(ch.diff)} (${sign}${ch.pct}%)
                                    </span>
                                </div>
                            `;
                        }).join('');

                        priceChangesSummaryHtml = `
                            <div style="margin-bottom: 14px; padding: 12px; background: #faf5ff; border: 1px solid #f3e8ff; border-radius: 12px;">
                                <div style="font-weight: 700; color: #7e22ce; font-size: 12px; margin-bottom: 8px; display: flex; align-items: center; gap: 6px;">
                                    📊 Registro Exclusivo de Cambios de Precio de Catálogo (${priceChanges.length}):
                                </div>
                                ${changeRowsHtml}
                            </div>
                        `;
                    }

                    const timelineCardsHtml = grouped.map((g, gIdx) => {
                        const paidStr = CurrencyFormatter.format(g.unitPricePaid);
                        const hasDiscount = g.discountAmount > 0;
                        const grossStr = hasDiscount ? CurrencyFormatter.format(g.unitPriceGross) : paidStr;
                        const savedStr = hasDiscount ? CurrencyFormatter.format(g.discountAmount) : null;
                        const count = g.orders.length;
                        const countLabel = count === 1 ? '1 compra' : `${count} compras`;

                        const vNamesStr = Array.isArray(g.variantNames) && g.variantNames.length > 0 ? g.variantNames.join(', ') : (g.variantName || 'Estándar');
                        const variantChip = `<span style="color: ${vNamesStr === 'Estándar' ? '#64748b' : '#6b21a8'}; font-weight: 600; background: ${vNamesStr === 'Estándar' ? '#f1f5f9' : '#faf5ff'}; border: 1px solid ${vNamesStr === 'Estándar' ? '#e2e8f0' : '#f3e8ff'}; padding: 2px 8px; border-radius: 6px; white-space: nowrap;">🎨 ${vNamesStr}</span>`;

                        const orderLinks = g.orders.map(o => {
                            const url = deps.http.getOrderUrl(o.orderGid);
                            return url
                                ? `<a href="${SafeHtml.escapeUrl(url)}" target="_blank" rel="noopener noreferrer" style="font-weight: 700; color: #9333ea; background: #f3e8ff; border: 1px solid #e9d5ff; padding: 2px 8px; border-radius: 6px; font-size: 11px; text-decoration: none; white-space: nowrap; transition: all 0.2s ease;" onmouseover="this.style.background='#9333ea'; this.style.color='#ffffff';" onmouseout="this.style.background='#f3e8ff'; this.style.color='#9333ea';">${SafeHtml.escape(o.orderName)} ↗</a>`
                                : `<span style="font-weight: 700; color: #9333ea; background: #f3e8ff; border: 1px solid #e9d5ff; padding: 2px 8px; border-radius: 6px; font-size: 11px; white-space: nowrap;">${SafeHtml.escape(o.orderName)}</span>`;
                        }).join(' ');

                        const dateStrs = g.dates.map(d => DateFormatter.formatDateShort(d)).filter(Boolean);
                        const dateLabel = dateStrs.length > 0
                            ? (dateStrs.length === 1 ? dateStrs[0] : `${dateStrs[0]} ➔ ${dateStrs[dateStrs.length - 1]}`)
                            : 'Sin fecha';

                        return `
                            <div style="position: relative; padding-left: 24px; margin-bottom: 8px;">
                                <div style="position: absolute; left: 4px; top: 14px; width: 10px; height: 10px; border-radius: 50%; background: #9333ea; border: 2px solid #ffffff; box-shadow: 0 0 0 2px #e9d5ff; z-index: 2;"></div>
                                ${gIdx < grouped.length - 1 ? `<div style="position: absolute; left: 8px; top: 24px; bottom: -12px; width: 2px; background: #e9d5ff; z-index: 1;"></div>` : ''}

                                <div style="background: #ffffff; border: 1px solid #e9d5ff; border-radius: 12px; padding: 12px 16px; font-size: 11px; box-shadow: 0 2px 6px rgba(147, 51, 234, 0.04);">
                                    <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 8px;">
                                        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                                            ${variantChip}
                                            <span style="font-weight: 700; color: #15803d; background: #f0fdf4; border: 1px solid #dcfce7; padding: 2px 8px; border-radius: 6px; white-space: nowrap;">× ${countLabel}</span>
                                            <span style="color: #64748b; font-weight: 600; background: #f8fafc; border: 1px solid #e2e8f0; padding: 2px 8px; border-radius: 6px; white-space: nowrap;">📅 ${dateLabel}</span>
                                        </div>
                                        <div style="text-align: right; display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                                            <div style="display: flex; flex-direction: column; align-items: flex-end;">
                                                <span style="font-weight: 800; color: #1e293b; font-size: 13px; white-space: nowrap;">${paidStr} <span style="font-size: 10px; font-weight: 500; color: #64748b;">/ und.</span></span>
                                                ${hasDiscount ? `<span style="color: #94a3b8; font-size: 10px; text-decoration: line-through; white-space: nowrap;">Precio lista: ${grossStr}</span>` : ''}
                                            </div>
                                            ${savedStr ? `<span style="background: #fef3c7; color: #b45309; border: 1px solid #fde68a; padding: 3px 8px; border-radius: 6px; font-weight: 700; font-size: 10px; white-space: nowrap;">🎁 Ahorro ${savedStr}/und. ${g.discountCode ? `(${SafeHtml.escape(g.discountCode)})` : ''}</span>` : `<span style="background: #f1f5f9; color: #64748b; border: 1px solid #e2e8f0; padding: 3px 8px; border-radius: 6px; font-weight: 600; font-size: 10px; white-space: nowrap;">Sin descuento</span>`}
                                        </div>
                                    </div>
                                    <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap; pt-2; border-top: 1px dashed #f1f5f9; padding-top: 8px; font-size: 11px; color: #475569;">
                                        <span style="font-weight: 700; color: #9333ea;">🛍️ Pedidos (${g.orders.length}):</span> ${orderLinks}
                                    </div>
                                </div>
                            </div>
                        `;
                    }).join('');

                    historySubRowHtml = `
                        <tr id="${historyRowId}" style="display: none; background: #faf5ff; border-bottom: 2px solid #e9d5ff;">
                            <td colspan="5" style="padding: 14px 18px;">
                                <div style="background: #ffffff; border: 1px solid #e2d8ee; border-radius: 14px; padding: 16px; box-shadow: 0 6px 16px rgba(147, 51, 234, 0.08);">
                                    <div style="font-weight: 700; color: #7e22ce; font-size: 13px; margin-bottom: 12px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #f3e8ff; padding-bottom: 8px;">
                                        <span style="display: flex; align-items: center; gap: 6px;">📜 Histórico de Pedidos & Precios — <strong style="color: #16081e;">${SafeHtml.escape(p.title)}</strong></span>
                                        <span style="font-size: 11px; color: #6b21a8; background: #f3e8ff; border: 1px solid #e9d5ff; padding: 3px 10px; border-radius: 12px; font-weight: 700;">📅 Periodo Activo: ${SafeHtml.escape(p.dateRangeStr || 'Sin fecha')}</span>
                                    </div>

                                    ${priceChangesSummaryHtml}

                                    <div style="font-weight: 700; color: #475569; font-size: 11px; margin: 10px 0 8px 0;">📜 Cronograma Completo de Compras:</div>
                                    <div style="display: flex; flex-direction: column; gap: 2px;">
                                        ${timelineCardsHtml}
                                    </div>
                                </div>
                            </td>
                        </tr>
                    `;
                }

                const toggleHistoryBtn = (grouped && grouped.length > 0) ? `
                    <button class="shopify-toggle-history-btn" data-target="${historyRowId}" style="background: #f8f5fb; color: #9333ea; border: 1px solid #e2d8ee; padding: 3px 8px; border-radius: 12px; font-size: 10px; font-weight: 600; cursor: pointer; margin-top: 4px; display: inline-flex; align-items: center; gap: 4px; transition: all 0.2s ease;" onmouseover="this.style.background='#9333ea'; this.style.color='#ffffff';" onmouseout="this.style.background='#f8f5fb'; this.style.color='#9333ea';">
                        📜 Histórico de Precios (${grouped.length})
                    </button>
                ` : '';

                top10RowsHtml += `
                    <tr style="border-bottom: 1px solid #f0ecf4;">
                        <td style="padding: 12px 14px; font-weight: 700; color: #9333ea; font-size: 13px;">#${idx + 1}</td>
                        <td style="padding: 12px 14px;">
                            <div style="display: flex; align-items: center; gap: 10px;">
                                ${imgHtml}
                                <div>
                                    ${titleHtml}
                                    ${variantBadgeHtml ? `<br>${variantBadgeHtml}` : ''}
                                </div>
                            </div>
                        </td>
                        <td style="padding: 12px 14px; text-align: center; font-weight: 700; color: #16081e; font-size: 13px;">${p.quantity} und.</td>
                        <td style="padding: 12px 14px; text-align: center;">
                            <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;">
                                <div>${priceHistoryHtml}</div>
                                ${(periodChipHtml || toggleHistoryBtn || discountChipHtml) ? `<div style="display: flex; align-items: center; justify-content: center; gap: 4px; flex-wrap: wrap;">${periodChipHtml}${discountChipHtml}${toggleHistoryBtn}</div>` : ''}
                            </div>
                        </td>
                        <td style="padding: 12px 14px; text-align: right; font-weight: 700; color: #2e7d32; font-size: 13px; white-space: nowrap;">${CurrencyFormatter.format(p.totalSpent)}</td>
                    </tr>
                    ${historySubRowHtml}
                `;
            });
        }
        return top10RowsHtml;
    },
    renderDiscountRowsHtml(discountBreakdown) {
        let discountRowsHtml = '';
        if (discountBreakdown.length === 0) {
            discountRowsHtml = `<tr><td colspan="3" style="padding: 20px; text-align: center; color: #70647a;">No se registran cupones de descuento aplicados.</td></tr>`;
        } else {
            discountBreakdown.forEach((d) => {
                let typeBadgeHtml = '';
                if (d.type === 'manual') {
                    typeBadgeHtml = `<span style="background: #ede9fe; color: #7c3aed; border: 1px solid #ddd6fe; padding: 2px 8px; border-radius: 999px; font-weight: 700; font-size: 10px; text-transform: uppercase; letter-spacing: 0.3px; white-space: nowrap;">${SVG_ICONS.tagInline} Manual</span>`;
                } else if (d.type === 'automatic') {
                    typeBadgeHtml = `<span style="background: #dbeafe; color: #1d4ed8; border: 1px solid #bfdbfe; padding: 2px 8px; border-radius: 999px; font-weight: 700; font-size: 10px; text-transform: uppercase; letter-spacing: 0.3px; white-space: nowrap;">${SVG_ICONS.tagInline} Automático</span>`;
                }

                const dOrdersLinks = (Array.isArray(d.orders) && d.orders.length > 0)
                    ? d.orders.map(o => {
                        const url = deps.http.getOrderUrl(o.gid);
                        return url ? `<a href="${SafeHtml.escapeUrl(url)}" target="_blank" rel="noopener noreferrer" style="color:#b45309; text-decoration:underline; font-weight:600; padding:1px 5px; background:#fff8e1; border-radius:4px; border:1px solid #fef3c7;">${SafeHtml.escape(o.name)}</a>` : `<span style="color:#b45309; font-weight:600;">${SafeHtml.escape(o.name)}</span>`;
                    }).join(' ')
                    : '';

                discountRowsHtml += `
                    <tr style="border-bottom: 1px solid #f0ecf4;">
                        <td style="padding: 12px 14px; font-weight: 700; color: #b45309; font-size: 13px;">
                            <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                                ${SVG_ICONS.tagInline} ${SafeHtml.escape(d.code)} ${typeBadgeHtml}
                            </div>
                            ${dOrdersLinks ? `<div style="margin-top: 4px; font-size: 11px; color: #70647a; font-weight: 400; display: flex; align-items: center; gap: 4px; flex-wrap: wrap;"><span>Pedidos:</span> ${dOrdersLinks}</div>` : ''}
                        </td>
                        <td style="padding: 12px 14px; text-align: center; font-weight: 600; font-size: 13px; color: #16081e;">${d.count} ${d.count === 1 ? 'pedido' : 'pedidos'}</td>
                        <td style="padding: 12px 14px; text-align: right; font-weight: 700; color: #2e7d32; font-size: 13px;">${CurrencyFormatter.format(d.totalSaved)} ahorrado</td>
                    </tr>
                `;
            });
        }
        return discountRowsHtml;
    },
    renderPaymentRowsHtml(paymentBreakdown) {
        let paymentRowsHtml = '';
        if (paymentBreakdown.length === 0) {
            paymentRowsHtml = `<tr><td colspan="3" style="padding: 20px; text-align: center; color: #70647a;">Sin datos de medios de pago.</td></tr>`;
        } else {
            paymentBreakdown.forEach((pm) => {
                const pmOrdersLinks = (Array.isArray(pm.orders) && pm.orders.length > 0)
                    ? pm.orders.map(o => {
                        const url = deps.http.getOrderUrl(o.gid);
                        return url ? `<a href="${SafeHtml.escapeUrl(url)}" target="_blank" rel="noopener noreferrer" style="color:#1d4ed8; text-decoration:underline; font-weight:600; padding:1px 5px; background:#eff6ff; border-radius:4px; border:1px solid #dbeafe;">${SafeHtml.escape(o.name)}</a>` : `<span style="color:#1d4ed8; font-weight:600;">${SafeHtml.escape(o.name)}</span>`;
                    }).join(' ')
                    : '';

                paymentRowsHtml += `
                    <tr style="border-bottom: 1px solid #f0ecf4;">
                        <td style="padding: 12px 14px; font-weight: 600; color: #1d4ed8; font-size: 13px;">
                            <div style="display: flex; align-items: center; gap: 6px;">
                                ${SVG_ICONS.card} ${SafeHtml.escape(pm.method)}
                            </div>
                            ${pmOrdersLinks ? `<div style="margin-top: 4px; font-size: 11px; color: #70647a; font-weight: 400; display: flex; align-items: center; gap: 4px; flex-wrap: wrap;"><span>Pedidos:</span> ${pmOrdersLinks}</div>` : ''}
                        </td>
                        <td style="padding: 12px 14px; text-align: center; font-weight: 600; font-size: 13px; color: #16081e;">${pm.count} ${pm.count === 1 ? 'pedido' : 'pedidos'}</td>
                        <td style="padding: 12px 14px; text-align: right; font-weight: 700; color: #16081e; font-size: 13px;">${CurrencyFormatter.format(pm.totalSpent)}</td>
                    </tr>
                `;
            });
        }
        return paymentRowsHtml;
    },
    renderModalHtml({ top10RowsHtml, discountRowsHtml, paymentRowsHtml, currentSortMode }) {
        return `
            <div style="background: #ffffff; border-radius: 16px; width: 95vw; max-width: 1200px; max-height: 90vh; overflow: auto; box-shadow: 0 20px 50px rgba(0,0,0,0.3); border: 2px solid #9333ea; font-family: 'Poppins', sans-serif;">
                <div style="padding: 20px 24px; border-bottom: 1px solid #f0ecf4; display: flex; align-items: center; justify-content: space-between; background: linear-gradient(135deg, #f8f5fb 0%, #ffffff 100%); border-top-left-radius: 14px; border-top-right-radius: 14px; position: sticky; top: 0; z-index: 10;">
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <span style="font-size: 22px;">🏆</span>
                        <div>
                            <h2 style="margin: 0; font-size: 18px; font-weight: 700; color: #16081e;">Reporte Completo de Analítica</h2>
                            <span style="font-size: 12px; color: #70647a;">Productos Más Comprados, Cupones Ahorrados y Medios de Pago</span>
                        </div>
                    </div>
                    <button id="shopify-modal-close" style="background: #f0ecf4; border: none; border-radius: 50%; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; cursor: pointer; color: #16081e;">
                        ${SVG_ICONS.close}
                    </button>
                </div>

                <div style="padding: 20px 24px;">
                    <!-- Seccion Productos Mas Comprados -->
                    <div style="margin-bottom: 28px;">
                        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; flex-wrap: wrap; gap: 10px;">
                            <h3 style="margin: 0; font-size: 15px; font-weight: 700; color: #9333ea; display: flex; align-items: center; gap: 6px;">
                                ${SVG_ICONS.trophy} Productos Más Comprados
                            </h3>
                            <div style="display: flex; align-items: center; gap: 6px; background: #f8f5fb; padding: 3px; border-radius: 8px; border: 1px solid #e2d8ee;">
                                <button id="shopify-sort-qty-btn" style="padding: 4px 10px; border-radius: 6px; border: none; background: ${currentSortMode === 'quantity' ? '#9333ea' : 'transparent'}; color: ${currentSortMode === 'quantity' ? '#ffffff' : '#70647a'}; font-size: 11px; font-weight: 700; cursor: pointer; transition: all 0.2s ease;">
                                    📦 Por Unidades
                                </button>
                                <button id="shopify-sort-spent-btn" style="padding: 4px 10px; border-radius: 6px; border: none; background: ${currentSortMode === 'spent' ? '#9333ea' : 'transparent'}; color: ${currentSortMode === 'spent' ? '#ffffff' : '#70647a'}; font-size: 11px; font-weight: 700; cursor: pointer; transition: all 0.2s ease;">
                                    💰 Por Valor Invertido
                                </button>
                            </div>
                        </div>
                        <div style="border: 1px solid #e2d8ee; border-radius: 10px; overflow-x: auto; width: 100%;">
                            <table style="width: 100%; border-collapse: collapse; text-align: left; table-layout: auto;">
                                <thead>
                                    <tr style="background: #f8f5fb; border-bottom: 1px solid #e2d8ee; font-size: 11px; color: #70647a; text-transform: uppercase;">
                                        <th style="padding: 10px 12px; width: 36px;">Pos</th>
                                        <th style="padding: 10px 12px; min-width: 220px;">Producto</th>
                                        <th style="padding: 10px 12px; text-align: center; width: 90px;">Unidades</th>
                                        <th style="padding: 10px 12px; text-align: center;">Precio Unitario / Histórico</th>
                                        <th style="padding: 10px 12px; text-align: right; width: 140px;">Total Invertido</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${top10RowsHtml}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <!-- Seccion Descuentos y Cupones -->
                    <div style="margin-bottom: 28px;">
                        <h3 style="margin: 0 0 14px 0; font-size: 15px; font-weight: 700; color: #b45309; display: flex; align-items: center; gap: 6px;">
                            ${SVG_ICONS.piggy} Descuentos & Cupones Aplicados
                        </h3>
                        <div style="border: 1px solid #fef3c7; border-radius: 10px; overflow: hidden;">
                            <table style="width: 100%; border-collapse: collapse; text-align: left;">
                                <thead>
                                    <tr style="background: #fff8e1; border-bottom: 1px solid #fef3c7; font-size: 11px; color: #b45309; text-transform: uppercase;">
                                        <th style="padding: 10px 14px;">Código de Cupón</th>
                                        <th style="padding: 10px 14px; text-align: center;">Uso</th>
                                        <th style="padding: 10px 14px; text-align: right;">Total Ahorrado</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${discountRowsHtml}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <!-- Seccion Medios de Pago -->
                    <div>
                        <h3 style="margin: 0 0 14px 0; font-size: 15px; font-weight: 700; color: #1d4ed8; display: flex; align-items: center; gap: 6px;">
                            ${SVG_ICONS.card} Medios de Pago Utilizados
                        </h3>
                        <div style="border: 1px solid #dbeafe; border-radius: 10px; overflow: hidden;">
                            <table style="width: 100%; border-collapse: collapse; text-align: left;">
                                <thead>
                                    <tr style="background: #eff6ff; border-bottom: 1px solid #dbeafe; font-size: 11px; color: #1d4ed8; text-transform: uppercase;">
                                        <th style="padding: 10px 14px;">Medio de Pago</th>
                                        <th style="padding: 10px 14px; text-align: center;">Pedidos</th>
                                        <th style="padding: 10px 14px; text-align: right;">Monto Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${paymentRowsHtml}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },
    bindModalEvents(modal, ordersMap, currentSortMode) {
        modal.querySelectorAll('.shopify-toggle-history-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = btn.getAttribute('data-target');
                const targetRow = modal.querySelector('#' + targetId);
                if (targetRow) {
                    const isHidden = targetRow.style.display === 'none';
                    targetRow.style.display = isHidden ? 'table-row' : 'none';
                    btn.style.background = isHidden ? '#9333ea' : '#f8f5fb';
                    btn.style.color = isHidden ? '#ffffff' : '#9333ea';
                }
            });
        });

        const sortQtyBtn = modal.querySelector('#shopify-sort-qty-btn');
        if (sortQtyBtn) {
            sortQtyBtn.onclick = () => {
                if (currentSortMode !== 'quantity') {
                    AnalyticsModalView.openAnalyticsModal(ordersMap, 'quantity');
                }
            };
        }

        const sortSpentBtn = modal.querySelector('#shopify-sort-spent-btn');
        if (sortSpentBtn) {
            sortSpentBtn.onclick = () => {
                if (currentSortMode !== 'spent') {
                    AnalyticsModalView.openAnalyticsModal(ordersMap, 'spent');
                }
            };
        }

        const closeBtn = document.getElementById('shopify-modal-close');
        if (closeBtn) closeBtn.onclick = () => modal.remove();
        modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
    }
    };

    const OrderDetailView = {
    parseNativeAmount(text) {
        const str = String(text || '');
        const match = str.match(/\$\s*([\d.,]+)/) || str.match(/^\s*([\d.,]+)\s*$/);
        if (!match) return 0;
        const value = parseFloat(match[1].replace(/\./g, '').replace(',', '.'));
        return Number.isFinite(value) ? value : 0;
    },

    findNativeTotalAmount() {
        const leaves = Array.from(document.querySelectorAll('span, p, div, strong, dt, dd, li'));
        for (const label of leaves) {
            if (label.children.length !== 0) continue;
            if (!/^total:?$/i.test((label.textContent || '').trim())) continue;
            const sibling = label.nextElementSibling;
            const amount = sibling ? this.parseNativeAmount(sibling.textContent) : 0;
            if (amount > 0) return amount;
            const container = label.parentElement;
            if (container && (container.textContent || '').length < 120) {
                const containerAmount = this.parseNativeAmount(container.textContent);
                if (containerAmount > 0) return containerAmount;
            }
        }
        return 0;
    },

    injectOrderDetailWithoutDiscount(order) {
        const id = 'shopify-order-detail-without-discount';
        document.getElementById(id)?.remove();
        if (!order || !AppState.route.isDetailPage) return;

        const candidates = Array.from(document.querySelectorAll('span, p, div, strong, dt, dd, li'));
        const label = candidates.find(node => node.children.length === 0 && /ahorro\s*total/i.test(node.textContent || ''));
        const savingsText = label ? `${label.textContent || ''} ${label.parentElement?.textContent || ''}` : '';
        const nativeMatch = savingsText.match(/ahorro\s*total\s*\$?\s*([\d.,]+)/i);
        const nativeSavings = nativeMatch ? this.parseNativeAmount(nativeMatch[1]) : 0;

        const nativePaid = this.findNativeTotalAmount();
        const paid = nativePaid > 0 ? nativePaid : (Number(order.price) || 0);
        if (paid <= 0) return;

        const gross = nativeSavings > 0
            ? (paid + nativeSavings)
            : (Number(order.priceBeforeDiscounts) || (paid + (Number(order.discountAmount) || 0)));
        if (gross <= 0) return;

        const saved = Math.max(0, gross - paid);
        const el = document.createElement('div');
        el.id = id;
        el.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 12px;box-sizing:border-box;width:100%;margin:10px 0 2px;padding:8px 12px;background:#faf5ff;border:1px solid #f0e6f7;border-radius:8px;font-family:inherit;font-size:12px;';
        el.innerHTML = `
            <span style="display:inline-flex;align-items:center;gap:4px;font-weight:700;color:#6b21a8;white-space:nowrap;">${SVG_ICONS.receipt} Total sin descuento</span>
            <span style="display:inline-flex;align-items:baseline;gap:6px;flex-wrap:wrap;justify-content:flex-end;">
                <strong style="font-size:13px;color:#16081e;white-space:nowrap;">${SafeHtml.escape(CurrencyFormatter.format(gross))}</strong>
                ${saved > 0 ? `<span style="font-weight:500;color:#70647a;font-size:11px;white-space:nowrap;">(ahorro ${SafeHtml.escape(CurrencyFormatter.format(saved))})</span>` : ''}
            </span>
        `;

        const anchor = label ? (label.parentElement || label) : document.getElementById('shopify-detail-info');
        if (anchor && anchor.parentNode) {
            anchor.parentNode.insertBefore(el, anchor.nextSibling);
        }
    },

    injectOrderDetailSummary() {
        if (!AppState.route.isDetailPage) return;
        const ordersMap = deps.repository.getAll();
        const gid = `gid://shopify/Order/${AppState.route.detailOrderId}`;
        let order = null;
        let orderName = `#${AppState.route.detailOrderId}`;

        for (const k in ordersMap) {
            const o = ordersMap[k];
            if (o && (o.gid === gid || k === `#${AppState.route.detailOrderId}`)) {
                order = o;
                orderName = k;
                break;
            }
        }

        if (!order) {
            ordersMap[`#${AppState.route.detailOrderId}`] = { price: 0, date: null, gid: gid, detailFetched: false, verifiedNoDiscount: false, syncAttempts: 0 };
            deps.repository.save(ordersMap);
            order = ordersMap[`#${AppState.route.detailOrderId}`];
            OrderSyncService.forceSyncCurrentOrder(orderName);
        } else if (!AppState.sync.detailPageForcedRefresh) {
            AppState.sync.detailPageForcedRefresh = true;
            const isFullyVerified = !!(order.detailFetched || order.verifiedNoDiscount);
            if (!isFullyVerified || !order.items || order.items.length === 0) {
                OrderSyncService.forceSyncCurrentOrder(orderName);
            }
        }

        document.getElementById('shopify-order-detail-summary')?.remove();

        const nativeDateEl = DomQuery.findNativeDateElement();
        if (nativeDateEl && order.date) {
            nativeDateEl.textContent = `Fecha de confirmación: ${DateFormatter.formatOrderDate(order.date)}`;
        }

        const targetCard = DomQuery.findPaymentTargetCard();
        if (targetCard) {
            let infoRow = targetCard.querySelector('#shopify-detail-info');
            if (!infoRow) {
                infoRow = document.createElement('div');
                infoRow.id = 'shopify-detail-info';
                infoRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 16px 4px;padding:8px 12px;background:#f8f5fb;border:1px solid #e9ddf5;border-radius:8px;font-family:Poppins,sans-serif;';
                targetCard.appendChild(infoRow);
            }
            const chips = [];
            if (order.paymentMethod) {
                chips.push(`<span style="font-size:11px;font-weight:700;color:#1d4ed8;background:#eff6ff;border:1px solid #dbeafe;padding:4px 10px;border-radius:8px;white-space:nowrap;">${SVG_ICONS.card} <strong>Pago:</strong> ${SafeHtml.escape(order.paymentMethod)}</span>`);
            }
            infoRow.innerHTML = chips.join('');
            infoRow.style.display = chips.length ? 'flex' : 'none';
        }

        OrderDetailView.injectOrderDetailWithoutDiscount(order);
        OrderDetailView.injectDetailNote(order);
        OrderDetailView.injectOrderDetailProductLinks(order);
    },

    injectOrderDetailProductLinks(order) {
        if (!AppState.route.isDetailPage || !order || !Array.isArray(order.items) || order.items.length === 0) return;

        const itemsWithUrl = order.items.filter(item => item && item.url && typeof item.url === 'string' && item.url.trim().length > 0);
        if (itemsWithUrl.length === 0) return;

        const normalize = (str) => String(str || '').replace(/\s+/g, ' ').trim().toLowerCase();

        // 1. Actualizar enlaces <a> existentes que coincidan exactamente con el nombre de un producto
        const existingLinks = document.querySelectorAll('a:not([id^="shopify-"]):not([class*="shopify-nav"]):not([class*="shopify-stat"])');
        existingLinks.forEach(a => {
            const linkText = normalize(a.textContent);
            if (!linkText) return;
            const matchedItem = itemsWithUrl.find(it => normalize(it.title) === linkText);
            if (matchedItem) {
                const safeExistingUrl = SafeHtml.safeUrl(matchedItem.url);
                if (!safeExistingUrl) return;
                a.href = safeExistingUrl;
                a.target = '_blank';
                a.rel = 'noopener noreferrer';
                a.setAttribute('data-shopify-product-link', 'true');
                a.style.cursor = 'pointer';
                a.style.color = 'inherit';
                a.style.textDecoration = 'none';
                a.onmouseover = function () { this.style.textDecoration = 'underline'; };
                a.onmouseout = function () { this.style.textDecoration = 'none'; };
                a.addEventListener('click', (e) => { e.stopPropagation(); });
            }
        });

        // 2. Localizar únicamente el nodo de texto más profundo que contenga el nombre exacto del producto
        const ignoredIds = ['shopify-top-analytics-panel', 'shopify-nav-floating-container', 'shopify-analytics-modal', 'shopify-clear-dialog', 'shopify-order-detail-summary', 'shopify-detail-note-row', 'shopify-detail-info', 'shopify-order-detail-without-discount'];
        const candidates = document.querySelectorAll('h1, h2, h3, h4, h5, h6, p, span, strong, b, td, div');

        candidates.forEach(el => {
            if (ignoredIds.some(id => el.closest('#' + id))) return;
            if (el.getAttribute('data-shopify-product-link') === 'true' || el.closest('a[data-shopify-product-link="true"]')) return;
            if (el.querySelector('a')) return;

            const elText = normalize(el.textContent);
            if (!elText) return;

            // Coincidencia EXACTA con el título del producto
            const matchedItem = itemsWithUrl.find(it => normalize(it.title) === elText);
            if (!matchedItem) return;

            // Si algún elemento hijo también tiene exactamente el mismo texto, dejamos que se procese el hijo (el nodo más profundo)
            const hasMatchingChild = Array.from(el.children).some(child => normalize(child.textContent) === elText);
            if (hasMatchingChild) return;

            if (el.tagName.toLowerCase() === 'a') {
                const safeAnchorUrl = SafeHtml.safeUrl(matchedItem.url);
                if (!safeAnchorUrl) return;
                el.href = safeAnchorUrl;
                el.target = '_blank';
                el.rel = 'noopener noreferrer';
                el.setAttribute('data-shopify-product-link', 'true');
                el.style.cursor = 'pointer';
                el.style.color = 'inherit';
                el.style.textDecoration = 'none';
                el.onmouseover = function () { this.style.textDecoration = 'underline'; };
                el.onmouseout = function () { this.style.textDecoration = 'none'; };
                el.addEventListener('click', (e) => { e.stopPropagation(); });
            } else {
                const link = document.createElement('a');
                const safeLinkUrl = SafeHtml.safeUrl(matchedItem.url);
                if (!safeLinkUrl) return;
                link.href = safeLinkUrl;
                link.target = '_blank';
                link.rel = 'noopener noreferrer';
                link.className = 'shopify-product-link';
                link.setAttribute('data-shopify-product-link', 'true');
                link.title = matchedItem.title;
                link.style.cssText = 'color: inherit; text-decoration: none; cursor: pointer;';
                link.onmouseover = function () { this.style.textDecoration = 'underline'; };
                link.onmouseout = function () { this.style.textDecoration = 'none'; };
                link.addEventListener('click', (e) => { e.stopPropagation(); });

                while (el.firstChild) {
                    link.appendChild(el.firstChild);
                }

                el.appendChild(link);
                el.setAttribute('data-shopify-product-link', 'true');
            }
        });
    },

    injectDetailNote(order) {
        let row = document.getElementById('shopify-detail-note-row');
        if (!order.note) {
            if (row) row.remove();
            return;
        }
        let dl = document.querySelector('dl[aria-label="Detalles del pedido"]');
        if (!dl) {
            const heading = Array.from(document.querySelectorAll('h2, h3')).find(h => /Detalles del pedido/i.test(h.textContent || ''));
            if (heading) dl = heading.closest('section')?.querySelector('dl');
        }
        if (!dl) return;

        // Clonar una fila nativa para heredar las clases y, por tanto, los colores
        // exactos de la página (las clases atómicas de Shopify cambian y pueden
        // hacer que «Nota» se vea más oscura que «Contacto» o la dirección).
        const nativeRow = Array.from(dl.children).find(child =>
            child.id !== 'shopify-detail-note-row' && child.querySelector('dt') && child.querySelector('dd')
        );
        const templateKey = nativeRow ? nativeRow.outerHTML.replace(/<dd[\s\S]*$/, '') : '';
        if (row && row.dataset.note === order.note && row.dataset.template === templateKey) return;
        if (row) row.remove();

        if (nativeRow) {
            row = nativeRow.cloneNode(true);
            row.id = 'shopify-detail-note-row';
            row.dataset.note = order.note;
            row.dataset.template = templateKey;
            row.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));

            const deepestLeaf = (root) => {
                let el = root;
                while (el && el.children.length > 0) {
                    const child = Array.from(el.children).find(c => (c.textContent || '').trim());
                    if (!child) break;
                    el = child;
                }
                return el;
            };
            const dtLeaf = deepestLeaf(row.querySelector('dt')) || row.querySelector('dt');
            const ddLeaf = deepestLeaf(row.querySelector('dd')) || row.querySelector('dd');
            if (dtLeaf) dtLeaf.textContent = 'Nota';
            if (ddLeaf) ddLeaf.textContent = order.note;
        } else {
            row = document.createElement('div');
            row.id = 'shopify-detail-note-row';
            row.dataset.note = order.note;
            row.dataset.template = templateKey;
            row.className = '_1fragempz _1fragemrs _1fragemo6 _1fragemtl _1fragem5u _1fragemws yHNVE';
            row.innerHTML = `<dt class="CIq7V"><span class="_19gi7yt0 _19gi7yt18 _19gi7yt1h _19gi7yt1n _1fragem69">Nota</span></dt><dd class="V-ubC Xw6Ln"><p class="_1tx8jg70 _1fragemws _1tx8jg719 _1tx8jg71h _1tx8jg71j"><span class="oBbb8">${SafeHtml.escape(order.note)}</span></p></dd>`;
        }
        dl.insertBefore(row, dl.firstChild);
    }

    };

    const ClearStorageDialog = {
    askClearStorage() {
        const overlay = document.createElement('div');
        overlay.id = 'shopify-clear-dialog';
        overlay.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(15,7,26,0.6);display:flex;align-items:center;justify-content:center;z-index:999999;';
        overlay.innerHTML = `
            <div style="background:#fff;border-radius:14px;padding:20px 24px;max-width:360px;width:90%;border:2px solid #9333ea;font-family:Poppins,sans-serif;box-shadow:0 20px 50px rgba(0,0,0,.3);">
                <h3 style="margin:0 0 6px;font-size:15px;color:#16081e;">¿Qué quieres borrar?</h3>
                <p style="margin:0 0 12px;font-size:12px;color:#70647a;">Los pedidos se mantienen; solo se reinicia la parte de detalles/pago/nota.</p>
                <div style="display:flex;flex-direction:column;gap:8px;">
                    <button id="shopify-clear-details-btn" style="padding:10px 12px;border-radius:8px;border:1px solid #dbeafe;background:#eff6ff;color:#1d4ed8;font-weight:700;cursor:pointer;">Solo detalles (re-sincronizar)</button>
                    <button id="shopify-clear-all-btn" style="padding:10px 12px;border-radius:8px;border:1px solid #fee2e2;background:#fef2f2;color:#b91c1c;font-weight:700;cursor:pointer;">Borrar TODO y recargar página</button>
                    <button id="shopify-clear-cancel-btn" style="padding:10px 12px;border-radius:8px;border:1px solid #e2d8ee;background:#f8f5fb;color:#70647a;cursor:pointer;">Cancelar</button>
                </div>
            </div>`;
        document.body.appendChild(overlay);
        overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };

        overlay.querySelector('#shopify-clear-details-btn').onclick = () => {
            deps.repository.clearDetails();
            deps.repository.clearSyncProgress();
            overlay.remove();
            AppState.resumeSync();
            AppController.updateDashboard(true);
            OrderSyncService.loadAllOrders(false, true);
            Logger.logAnalytics('🧹 Todos los detalles (cupones, productos, notas, pago) borrados. Re-sincronizando...');
        };

        overlay.querySelector('#shopify-clear-all-btn').onclick = () => {
            AppState.stopSync();
            AppState.sync.isFullySynced = false;
            deps.repository.clearOrders();
            deps.repository.clearSyncProgress();
            deps.auth.clear();
            AppState.sync.detailPageForcedRefresh = false;
            AppState.resetFilters();
            overlay.remove();
            location.reload();
        };

        overlay.querySelector('#shopify-clear-cancel-btn').onclick = () => overlay.remove();
    }

    };

    const AppController = {
    handleRouteChange() {
        const newPath = window.location.pathname;
        if (newPath === AppState.route.path) return;
        AppState.updateRoute(newPath);
        AppState.sync.detailPageForcedRefresh = false;
        if (AppState.route.isDetailPage) {
            document.getElementById('shopify-top-analytics-panel')?.remove();
            document.getElementById('shopify-nav-floating-container')?.remove();
            setTimeout(() => {
                const cached = deps.repository.getAll();
                if (Object.keys(cached).length > 0) OrderDetailView.injectOrderDetailSummary();
                else OrderSyncService.syncMissingOrderDetails();
            }, 900);
        } else {
            DashboardView.renderNavFloatingButtons();
            AppController.updateDashboard(true);
        }
    },

    updateDashboard(forceRender = false) {
        DomScanner.scanDOMOrders();

        const ordersMap = deps.repository.getAll();
        const totalAllOrders = Object.keys(ordersMap).length;
        const filteredIds = OrderFilterService.filterOrders(ordersMap);

        const currentHash = `${filteredIds.length}_${totalAllOrders}_${AppState.filter.mode}_${AppState.filter.discount}_${AppState.sync.isSyncingDetails}_${AppState.sync.pendingSyncCurrent}_${AppState.sync.userStoppedSync}_${AppState.sync.isAutoLoadingAll}`;

        if (!forceRender && currentHash === AppState.sync.lastDashboardStateHash && document.getElementById('shopify-top-analytics-panel')) {
            if (AppState.route.isDetailPage) {
                OrderDetailView.injectOrderDetailSummary();
            } else {
                DashboardView.injectDatesIntoDOM();
            }
            if (!AppState.sync.userStoppedSync && !AppState.sync.isSyncingDetails) {
                OrderSyncService.syncMissingOrderDetails();
            }
            return;
        }

        AppState.sync.lastDashboardStateHash = currentHash;

        // Validar si el pedido más reciente del DOM ya está en la memoria local (localStorage)
        const articles = document.querySelectorAll('article');
        let newestDomOrderId = null;
        if (articles.length > 0) {
            newestDomOrderId = DomQuery.extractOrderIdFromArticle(articles[0]);
        }

        const isNewestInCache = newestDomOrderId && ordersMap[newestDomOrderId];
        const pagBtn = DomQuery.getPaginationButton();

        const pendingDetailCount = Object.values(ordersMap).filter(o => !(o.detailFetched || o.verifiedNoDiscount)).length;

        const brandAccent = ColorContrast.darkenToReadable(DomQuery.getBrandColor());
        let statusLabel = `${SVG_ICONS.check} Sincronizado`;
        let statusBgColor = '#2e7d32'; // verde

        if (AppState.sync.userStoppedSync) {
            statusLabel = `${SVG_ICONS.stop} Detenido`;
            statusBgColor = '#ea580c'; // naranja / rojo
            AppState.sync.isFullySynced = false;
        } else if (AppState.sync.isAutoLoadingAll) {
            statusLabel = `${SVG_ICONS.spin} Sincronizando...`;
            statusBgColor = brandAccent; // color de la tienda
            AppState.sync.isFullySynced = false;
        } else if (AppState.sync.isSyncingDetails && totalAllOrders > 0) {
            const syncedCount = Object.values(ordersMap).filter(o => o.detailFetched || o.verifiedNoDiscount).length;
            const pct = Math.round((syncedCount / totalAllOrders) * 100);
            statusLabel = `${SVG_ICONS.spin} Detalles ${syncedCount}/${totalAllOrders} (${pct}%)${AppState.sync.pendingSyncOrderName ? ' · ' + SafeHtml.escape(AppState.sync.pendingSyncOrderName) : ''}`;
            statusBgColor = brandAccent; // color de la tienda
            AppState.sync.isFullySynced = false;
        } else if (AppState.filter.mode !== 'all' || AppState.filter.discount !== 'all') {
            statusLabel = `${SVG_ICONS.search} Filtrando (${filteredIds.length} de ${totalAllOrders})`;
            statusBgColor = brandAccent; // color de la tienda
            AppState.sync.isFullySynced = isNewestInCache && !pagBtn && pendingDetailCount === 0;
        } else if (totalAllOrders === 0) {
            statusLabel = `${SVG_ICONS.spin} Sincronizando...`;
            statusBgColor = brandAccent;
            AppState.sync.isFullySynced = false;
        } else if (pagBtn || pendingDetailCount > 0) {
            statusLabel = `${SVG_ICONS.alert} Sincronización parcial`;
            statusBgColor = '#e65100';
            AppState.sync.isFullySynced = false;
        } else {
            statusLabel = `${SVG_ICONS.check} Sincronizado`;
            statusBgColor = '#2e7d32';
            AppState.sync.isFullySynced = true;
        }

        const orderCount = filteredIds.length;

        let totalSpent = 0;
        let totalGross = 0;
        let totalSavings = 0;

        filteredIds.forEach(id => {
            const orderData = ordersMap[id];
            const price = orderData.price || 0;
            const discountAmt = orderData.discountAmount || 0;
            const priceBefore = orderData.priceBeforeDiscounts || (price + discountAmt);

            totalSpent += price;
            totalGross += priceBefore;
            totalSavings += (priceBefore > price ? (priceBefore - price) : discountAmt);
        });

        const average = orderCount > 0 ? totalSpent / orderCount : 0;

        DashboardView.renderPanel({
            count: orderCount,
            totalSpentFormatted: CurrencyFormatter.format(totalSpent),
            totalGrossFormatted: CurrencyFormatter.format(totalGross),
            totalSavingsFormatted: CurrencyFormatter.format(totalSavings),
            avgFormatted: CurrencyFormatter.format(average),
            statusText: statusLabel,
            statusBgColor,
            isLoading: false
        });
        if (AppState.route.isDetailPage) {
            OrderDetailView.injectOrderDetailSummary();
        } else {
            DashboardView.injectDatesIntoDOM();
            DashboardView.applyDOMDateFilter(filteredIds);
        }
        if (!AppState.route.isDetailPage && DomQuery.getPaginationButton() && !AppState.sync.isAutoLoadingAll && !AppState.sync.userStoppedSync) {
            const articles = document.querySelectorAll('article');
            let hasAnyCachedVisible = false;
            const cachedOrders = deps.repository.getAll();
            for (const article of articles) {
                const orderId = DomQuery.extractOrderIdFromArticle(article);
                if (orderId && cachedOrders[orderId]) {
                    hasAnyCachedVisible = true;
                    break;
                }
            }
            if (!hasAnyCachedVisible || Object.keys(cachedOrders).length === 0) {
                OrderSyncService.loadAllOrders();
                return;
            }
        }
        OrderSyncService.syncMissingOrderDetails();
    },

    init() {
        setInterval(() => AppController.handleRouteChange(), 1000);
        Logger.logAnalytics('🚀 Userscript de Analítica de Pedidos inicializado correctamente.');
        DashboardView.renderPanel({
            count: 0,
            totalSpentFormatted: '$ 0,00',
            totalGrossFormatted: '$ 0,00',
            totalSavingsFormatted: '$ 0,00',
            avgFormatted: '$ 0,00',
            statusText: 'Cargando...',
            statusBgColor: null,
            isLoading: true
        });

        const cached = deps.repository.getAll();
        const ids = Object.keys(cached);
        if (ids.length > 0) {
            let totalSpent = 0;
            let totalGross = 0;
            let totalSavings = 0;

            ids.forEach(id => {
                const item = cached[id];
                const price = typeof item === 'object' ? item.price : item;
                const discountAmt = typeof item === 'object' ? (item.discountAmount || 0) : 0;
                const priceBefore = typeof item === 'object' ? (item.priceBeforeDiscounts || (price + discountAmt)) : price;

                totalSpent += price;
                totalGross += priceBefore;
                totalSavings += (priceBefore > price ? (priceBefore - price) : discountAmt);
            });

            DashboardView.renderPanel({
                count: ids.length,
                totalSpentFormatted: CurrencyFormatter.format(totalSpent),
                totalGrossFormatted: CurrencyFormatter.format(totalGross),
                totalSavingsFormatted: CurrencyFormatter.format(totalSavings),
                avgFormatted: CurrencyFormatter.format(totalSpent / ids.length),
                statusText: 'Caché Local',
                statusBgColor: null,
                isLoading: false
            });
            if (AppState.route.isDetailPage) {
                OrderDetailView.injectOrderDetailSummary();
            } else {
                DashboardView.injectDatesIntoDOM();
            }
        }

        if (!AppState.route.isDetailPage) {
            DashboardView.renderNavFloatingButtons();
            // Disparar carga automática inmediata y reintentar si el DOM de Shopify aún no ha montado el botón
            const startAutoLoad = () => {
                const pagBtn = DomQuery.getPaginationButton();
                if (pagBtn || AppState.sync.hasMorePagesDetected) {
                    const articles = document.querySelectorAll('article');
                    let hasAnyCachedVisible = false;
                    const cachedOrders = deps.repository.getAll();
                    for (const article of articles) {
                        const orderId = DomQuery.extractOrderIdFromArticle(article);
                        if (orderId && cachedOrders[orderId]) {
                            hasAnyCachedVisible = true;
                            break;
                        }
                    }
                    if (!hasAnyCachedVisible || Object.keys(cachedOrders).length === 0) {
                        OrderSyncService.loadAllOrders();
                    }
                    return true;
                }
                return false;
            };

            if (!startAutoLoad()) {
                let attempts = 0;
                const autoLoadInterval = setInterval(() => {
                    attempts++;
                    if (startAutoLoad() || attempts > 15) {
                        clearInterval(autoLoadInterval);
                        if (attempts > 15 && deps.repository.hasInterruptedSync()) {
                            deps.repository.clearSyncProgress();
                            OrderSyncService.syncMissingOrderDetails(null, true);
                        }
                    }
                }, 400);
            }
        }
        setTimeout(() => AppController.updateDashboard(), 500);
    }
    };
        return { AppController, DashboardView, AnalyticsModalView, OrderDetailView, OrderSyncService, ClearStorageDialog, FetchInterceptor, StyleInjector, DateFormatter, SafeHtml, deps };
    }

    // Raíz de composición: dependencias inyectadas (repositorio, gateway HTTP, auth)
    const app = createApp();
    app.StyleInjector.injectSpinStyles();
    app.FetchInterceptor.setupFetchInterceptor();
    window.addEventListener('load', () => app.AppController.init());
    setInterval(() => app.AppController.updateDashboard(), 3000);

})();
