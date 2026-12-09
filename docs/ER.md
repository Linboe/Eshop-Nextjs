# ER: Cozy Co

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : "has"
    AUTH_USERS ||--o{ ORDERS : "places"
    ORDERS ||--|{ ORDER_ITEMS : "contains"
    PRODUCTS ||--o{ ORDER_ITEMS : "is sold as"

    AUTH_USERS {
        uuid id PK
        text email
    }
    PROFILES {
        uuid id PK, FK
        text full_name
        timestamptz created_at
    }
    PRODUCTS {
        bigint id PK
        text name
        text description
        text material
        integer price
        integer stock
        text category
        text image_url
        timestamptz created_at
    }
    ORDERS {
        bigint id PK
        uuid user_id FK
        text full_name
        text address
        text postcode
        text city
        integer total
        text status
        text stripe_session_id
        timestamptz paid_at
        timestamptz confirmation_sent_at
        timestamptz confirmation_attempted_at
        timestamptz created_at
    }
    ORDER_ITEMS {
        bigint id PK
        bigint order_id FK
        bigint product_id FK
        text product_name
        integer unit_price
        integer quantity
    }
```

`auth.users` is managed by Supabase Auth. We only read its `id` and `email`. The email is the address that order confirmations are sent to.

## Rules the diagram does not show

- `products.price`, `orders.total` and `order_items.unit_price` are whole kronor (SEK). `price` and `unit_price` must be greater than 0. Stripe wants the amount in öre, so the amount sent to Stripe is the price times 100
- `products.stock` is the number in stock. It must be 0 or more (check constraint), and it defaults to 10. The database always has the right stock. The search service only has a copy
- `products.category` must be one of: `lighting`, `furniture`, `textiles`, `decor`, `tableware` (check constraint)
- `order_items.quantity` must be greater than 0 (check constraint)
- `orders.status` must be `pending`, `paid` or `cancelled` (check constraint), and it defaults to `pending`. Old orders with the status `placed` are changed to `paid` when the database is updated for stage 2
- A pending order becomes `paid` (the webhook, `checkout.session.completed`) or `cancelled` (the webhook, `checkout.session.expired`, a refused payment start, or a product that ran out). A paid order never changes status again
- `orders.stripe_session_id` is unique. It is empty until the Stripe session has been made. The webhook finds the order from the order number sent to Stripe, not from this column
- `orders.paid_at` is set at the same moment as the status becomes `paid`
- `orders.confirmation_sent_at` is the last time a confirmation email was sent (automatic or from "Send again"). It is empty if no email has been sent
- `orders.confirmation_attempted_at` reserves a "Send again" attempt. A new attempt is only allowed when it is empty or more than one minute old. It stays set when the email outcome is uncertain and is cleared when Resend confirms it rejected the email
- `profiles.id` is the same value as `auth.users.id`, so each user has at most one profile
- On delete: deleting a user deletes their profile and their orders, deleting an order deletes its items, and a product that has been ordered cannot be deleted (`order_items.product_id` restricts)
- `order_items.product_name` and `unit_price` are copied from the product when the order is made, so an old order keeps its name and price if the product changes later
- Row level security is on for every table, with no policies

## The search index (a copy, not a table)

The index in Algolia has one record per product. The record has `objectID` (the product id as text), `name`, `description`, `material`, `category`, `price`, `stock` and `inStock` (1 or 0). The search service only gives back the order of the products. The page reads the product itself from the database, so the price and stock on screen are always right.
