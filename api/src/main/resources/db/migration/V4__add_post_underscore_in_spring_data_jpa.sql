-- The first blog post, so a new site does not start empty. Edit it in the admin
-- dashboard: this file must not change once it has run, and never runs twice.
insert into post (slug, title, topic, summary, body_markdown, published_at, created_at, updated_at)
values (
  'underscore-in-spring-data-jpa-method-names',
  'Using the underscore in Spring Data JPA method names',
  'Spring Data JPA',
  'How to write repository method names that filter by fields in related tables, and how one underscore avoids a startup error.',
  $post$Spring Data JPA can build a query from a method name. That is easy to read while the fields belong to one table. Once you filter by a field two tables away, names like `findByCustomerAddressCity` become hard to read, and sometimes they stop your application from starting.

The underscore solves both problems. It tells Spring Data: **go into this related entity here**.

## The three tables

An order belongs to a customer, and a customer has an address.

```text
orders                 customer               address
------                 --------               -------
id                     id                     id
status                 name                   city
total                  address_id  ------->   zip_code
customer_id  ------->
```

The entities, without getters and setters:

```java
@Entity
@Table(name = "orders")
public class Order {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String status;
    private BigDecimal total;

    @ManyToOne(fetch = FetchType.LAZY)
    private Customer customer;
}

@Entity
public class Customer {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;

    @ManyToOne(fetch = FetchType.LAZY)
    private Address address;
}

@Entity
public class Address {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String city;
    private String zipCode;
}
```

## Finding orders by city

The city is two steps away from the order: `customer`, then `address`, then `city`. Write the same path in the method name, with an underscore at each step:

```java
public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByCustomer_Address_City(String city);
}
```

Hibernate then runs this SQL (aliases shortened):

```sql
select o.id, o.customer_id, o.status, o.total
from orders o
left join customer c on c.id = o.customer_id
left join address a on a.id = c.address_id
where a.city = ?
```

You wrote no query and no join. The path in the name was enough.

## Does it work without the underscore?

Yes, this method runs the same SQL:

```java
List<Order> findByCustomerAddressCity(String city);
```

But now Spring Data has to guess where one entity ends and the next begins. It looks for:

1. a field `customerAddressCity` in `Order`
2. a field `customerAddress`, and then `city` inside it
3. a field `customer`, and then `addressCity` or `address` and `city` inside it

Here the third guess is right, so it works.

## When the guess goes wrong

Suppose someone later adds a plain text field to `Order`:

```java
private String customerAddress; // address as printed on the invoice
```

Nobody touched the repository, but the application no longer starts:

```text
No property 'city' found for type 'String'; Traversed path: Order.customerAddress
```

Spring Data stopped at the second guess. It found `customerAddress`, looked for `city` inside a `String`, and gave up. It does not go back and try `customer`.

`findByCustomer_Address_City` still works, because it leaves nothing to guess.

## How to write these names

Build the name in this order:

| Part | Example |
| --- | --- |
| What to do | `findBy`, `countBy`, `existsBy` |
| Path to the field, `_` at each step | `Customer_Address_City` |
| Condition, if not "equals" | `IgnoreCase`, `In`, `GreaterThan` |
| More fields | `AndStatus` |
| Sorting | `OrderByCustomer_NameAsc` |

Use the **Java field names**, not the column names. The column is `zip_code`, but the field is `zipCode`, so you write `ZipCode`.

The underscore goes only between entities. It does not go before `And`, `In` or `OrderBy`.

## More examples

```java
// one step: orders -> customer
List<Order> findByCustomer_Name(String name);

// two steps, ignoring upper and lower case
List<Order> findByCustomer_Address_CityIgnoreCase(String city);

// a nested field and a field of the order itself
List<Order> findByCustomer_Address_CityAndStatus(String city, String status);

// a list of values and a comparison
List<Order> findByCustomer_Address_ZipCodeInAndTotalGreaterThan(
        List<String> zipCodes, BigDecimal total);

// sorting by a nested field
List<Order> findByStatusOrderByCustomer_NameAsc(String status);

// counting and checking
long countByCustomer_Address_City(String city);
boolean existsByCustomer_Address_ZipCode(String zipCode);
```

One more is worth knowing:

```java
List<Order> findByCustomer_Id(Long customerId);
```

This one needs no join, because `customer_id` is already in the `orders` table:

```sql
select o.id, o.customer_id, o.status, o.total
from orders o
where o.customer_id = ?
```

## Things to watch out for

- **Do not use underscores in your field names.** Spring Data reserves the underscore for this purpose, so call the field `zipCode`, not `zip_code`.
- **Filtering by the customer does not load the customer.** The SQL above selects only order columns. If you then read each customer's name, you get extra queries. Add `@EntityGraph(attributePaths = "customer.address")` to the method when you need that data too.
- **Typing mistakes show up at startup.** `findByCustomer_Address_Town` fails with `No property 'town' found for type 'Address'`, so you find out before your users do.
- **Some code checkers complain.** Java naming rules normally forbid underscores in method names, so you may need an exception for repositories.

## When to stop using method names

If a name has more than two or three conditions, write the query yourself:

```java
@Query("""
        select o from Order o
        where o.customer.address.city = :city
          and o.status = :status
          and o.total > :minTotal
        """)
List<Order> findLargeOrders(String city, String status, BigDecimal minTotal);
```

The path is the same, with dots instead of underscores, and the method gets a short name that says what it is for.

## In short

Without the underscore, Spring Data guesses the path. With it, you decide. For any field in a related table I use the underscore: it is easier to read, and a new field cannot break it.
$post$,
  '2026-12-31T08:14:21Z', '2026-12-31T08:14:21Z', '2026-12-31T08:14:21Z'
)
on conflict (slug) do nothing; -- databases that already have the post keep their version
