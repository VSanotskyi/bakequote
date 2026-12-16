# Product

## First customer workflow

A home baker prices an order for decorated cookies, reviews the result, and copies a plain-text quote to send to the customer.

The [README](../README.md) describes what is available today. The rules below specify the planned MVP. See the [roadmap](roadmap.md) for implementation and launch milestones.

## MVP boundaries

- Ship one decorated-cookie pricing calculator. See the [launch page requirements](seo.md#launch-page).
- Keep quote preparation in the browser. Sending the quote stays with the baker.
- Registration, payments, a backend, and ads are outside the MVP.

## Calculator inputs

| Required input            | Meaning                                                          |
| ------------------------- | ---------------------------------------------------------------- |
| Quantity ordered          | Number of cookies the customer will receive                      |
| Yield per batch           | Number of cookies produced by one batch                          |
| Ingredient cost per batch | Total ingredient cost for one batch                              |
| Total labor time          | Time spent preparing, baking, and decorating the order           |
| Hourly rate               | The baker's rate for that labor time                             |
| Total packaging cost      | Packaging for the cookies the customer receives                  |
| Target margin             | Percentage of selling price, from 0% inclusive to 100% exclusive |

Order name and pickup date are optional. All money inputs and outputs use USD, regardless of language. Localized decimal fields accept a single decimal comma or point. Enter amounts without thousands separators. The baker enters the hourly rate and target margin. Leave both for the baker to enter, with no suggested market values.

## Pricing rules

1. Compute batches as `ceil(quantity ordered / yield per batch)`. Both counts are positive whole numbers, and every batch is whole. The baked quantity is the batch count times the yield per batch.
2. Charge this order for the ingredients in every batch, including batches that produce extra cookies. Ingredient cost is the batch count times ingredient cost per batch.
3. Multiply total labor time in hours by the hourly rate. Add the entered packaging total for the customer quantity. Taxes, delivery, and fees are outside the calculation.
4. Add ingredient, labor, and packaging costs to get the order cost.
5. Divide order cost by `1 - target margin as a fraction`, then divide by quantity ordered. Round the resulting price per cookie up to a whole cent. A value already on a cent stays there. Margin is measured against selling price. Markup is measured against cost.
6. Multiply the rounded price per cookie by 12 for the price per dozen and by quantity ordered for the order total. These two prices use the same rounded unit price without another rounding step.

## Illustrative example

This demo uses illustrative numbers, not a suggested rate or an actual order. **Try an example** fills the calculator, with confirmation before replacing entered inputs. **Clear example** returns to an empty form. Saving or using a recipe is unavailable while the example is active.

| Item                            |   Value |
| ------------------------------- | ------: |
| Cookies ordered                 |      60 |
| Yield per batch                 |      24 |
| Full batches                    |       3 |
| Cookies baked                   |      72 |
| Ingredients at $12 per batch    |  $36.00 |
| Labor at 3 hours × $24 per hour |  $72.00 |
| Packaging                       |   $6.00 |
| Target margin                   |     20% |
| Order cost                      | $114.00 |
| Price per cookie                |   $2.38 |
| Price per dozen                 |  $28.56 |
| Order total                     | $142.80 |

## Customer quote

Use the ordered quantity and order total in the copied text, formatted in the selected language. Keep the currency in USD. The illustrative example produces this exact message.

> Hi! The total for 60 decorated cookies is $142.80. Let me know if you’d like to go ahead with the order.

If the baker enters a pickup date, append it on a separate line. Keep order cost, margin, and extra baked quantities out of the customer quote.

## Recipe template

**Save recipe** stores one template in the current browser. It saves only yield per batch and ingredient cost per batch. Saving again replaces the template. Restoring a template fills only those two fields. Order quantity, order name, and pickup date stay out of the template, along with the other quote inputs. Calculation and quote copying work without saving a recipe.
