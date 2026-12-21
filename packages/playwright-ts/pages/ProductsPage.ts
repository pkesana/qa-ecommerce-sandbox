import type { Locator, Page } from "@playwright/test";

export type SortOption = "featured" | "price-asc" | "price-desc" | "name-asc";

export class ProductsPage {
  readonly page: Page;
  readonly searchInput: Locator;
  readonly categorySelect: Locator;
  readonly priceSlider: Locator;
  readonly priceValue: Locator;
  readonly engravingFileInput: Locator;
  readonly engravingFilename: Locator;
  readonly inStockCheckbox: Locator;
  readonly resetFiltersButton: Locator;
  readonly viewCartLink: Locator;
  readonly feedbackBanner: Locator;
  readonly loadingIndicator: Locator;
  readonly emptyState: Locator;
  readonly productsGrid: Locator;

  constructor(page: Page) {
    this.page = page;
    this.searchInput = page.getByTestId("products-search-input");
    this.categorySelect = page.getByTestId("products-category-select");
    this.priceSlider = page.getByTestId("products-price-slider");
    this.priceValue = page.getByTestId("products-price-value");
    this.engravingFileInput = page.getByTestId("products-engraving-file-input");
    this.engravingFilename = page.getByTestId("products-engraving-filename");
    this.inStockCheckbox = page.getByTestId("products-instock-checkbox");
    this.resetFiltersButton = page.getByTestId("products-reset-filters-button");
    this.viewCartLink = page.getByTestId("products-view-cart-link");
    this.feedbackBanner = page.getByTestId("products-feedback-banner");
    this.loadingIndicator = page.getByTestId("products-loading");
    this.emptyState = page.getByTestId("products-empty-state");
    this.productsGrid = page.getByTestId("products-grid");
  }

  async goto(): Promise<void> {
    await this.page.goto("/products");
  }

  sortRadio(option: SortOption): Locator {
    return this.page.getByTestId(`products-sort-${option}-radio`);
  }

  productCard(slug: string): Locator {
    return this.page.getByTestId(`product-card-${slug}`);
  }

  addToCartButton(slug: string): Locator {
    return this.page.getByTestId(`product-add-${slug}-button`);
  }

  async search(query: string): Promise<void> {
    await this.searchInput.fill(query);
  }

  async selectCategory(category: string): Promise<void> {
    await this.categorySelect.selectOption(category);
  }

  async setMaxPrice(maxPrice: number): Promise<void> {
    await this.priceSlider.fill(String(maxPrice));
  }

  async setInStockOnly(checked: boolean): Promise<void> {
    await this.inStockCheckbox.setChecked(checked);
  }

  async selectSort(option: SortOption): Promise<void> {
    await this.sortRadio(option).check();
  }

  async uploadEngravingFile(filePath: string): Promise<void> {
    await this.engravingFileInput.setInputFiles(filePath);
  }

  async addToCart(slug: string): Promise<void> {
    await this.addToCartButton(slug).click();
  }
}
