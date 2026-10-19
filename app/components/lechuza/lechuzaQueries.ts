/** Liste ve öneri sorgularının paylaştığı ürün parçası (codegen burayı da okur). */
export const LECHUZA_ITEM_FRAGMENT = `#graphql
  fragment LechuzaMoney on MoneyV2 {
    amount
    currencyCode
  }
  fragment LechuzaItem on Product {
    id
    handle
    title
    vendor
    featuredImage {
      id
      altText
      url
      width
      height
    }
    selectedOrFirstAvailableVariant {
      id
      availableForSale
    }
    priceRange {
      minVariantPrice {
        ...LechuzaMoney
      }
    }
    compareAtPriceRange {
      minVariantPrice {
        ...LechuzaMoney
      }
    }
    options {
      name
      optionValues {
        name
        swatch {
          color
        }
      }
    }
  }
` as const;

