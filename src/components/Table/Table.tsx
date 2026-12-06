import { useMemo, useState } from "react"
import "./Table.css"
import type { Product } from "../../types/product";

type TableProps = {
  products: Product[],
  onDelete: (id: string | number) => void,
  onEdit?: (product: Product) => void;
  sellMode?: boolean;

}

type SortKey = keyof Product | "quantity";

const Table = ({ products, onDelete, onEdit, sellMode = true }: TableProps) => {
  const [quantities, setQuantities] = useState<Record<string | number, number>>({})
  const [sort, setSort] = useState<{ key: SortKey; direction: "asc" | "desc" } | null>(null)
  const role: string | null = localStorage.getItem("role");

  const sortedProducts = useMemo(() => {
    if (!sort) return products;
    return [...products].sort((a, b) => {
      const aValue = sort.key === "quantity" ? quantities[a.product_id] || 0 : a[sort.key];
      const bValue = sort.key === "quantity" ? quantities[b.product_id] || 0 : b[sort.key];
      const comparison = typeof aValue === "number" && typeof bValue === "number"
        ? aValue - bValue
        : String(aValue ?? "").localeCompare(String(bValue ?? ""), "es", { numeric: true });
      return sort.direction === "asc" ? comparison : -comparison;
    });
  }, [products, quantities, sort]);

  const toggleSort = (key: SortKey) => {
    setSort((current) => ({
      key,
      direction: current?.key === key && current.direction === "asc" ? "desc" : "asc",
    }));
  };

  const sortLabel = (label: string, key: SortKey) => (
    <button className="sort-header" onClick={() => toggleSort(key)}>
      {label} <span aria-hidden="true">{sort?.key === key ? (sort.direction === "asc" ? "↑" : "↓") : "↕"}</span>
    </button>
  );

  const handleQuantityChange = (id: string | number, value: number, stock: number) => {
    if (value > stock) {
      alert("La cantidad no puede ser mayor al stock disponible")
      value = stock
    }
    if (value < 1) value = 1
    setQuantities((prev) => ({ ...prev, [id]: value }))
  }

  const handleAdd = (product: Product) => {
    const existing = JSON.parse(localStorage.getItem("cart") || "[]") as (Product & { quantity: number })[]
    const quantity = quantities[product.product_id] || 0
    const productWithQuantity = { ...product, quantity }
    localStorage.setItem("cart", JSON.stringify([...existing, productWithQuantity]))
    alert(`Producto "${product.product}" añadido con cantidad ${quantity}`)
  }



  return (
    <div className="table-container">
      <table className="custom-table">
        <thead>
          <tr>
            <th>{sortLabel("Producto", "product")}</th>
            <th>{sortLabel("Precio", "sell_price")}</th>
            <th>{sortLabel("Stock", "stock")}</th>
            <th>{sortLabel("Categoría", "category")}</th>
            <th>{sortLabel("Laboratorio", "laboratory")}</th>
            <th>{sortLabel("Vencimiento", "expire_date")}</th>
            {sellMode && <th>{sortLabel("Cantidad", "quantity")}</th>}
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {sortedProducts.map((product) => (
            <tr key={product.product_id}>
              <td>{product.product}</td>
              <td>{product.sell_price}</td>
              <td>{product.stock}</td>
              <td>{product.category}</td>
              <td>{product.laboratory}</td>
              <td>{product.expire_date}</td>
              {sellMode && <td>
                <input
                  type="number"
                  min={1}
                  max={product.stock}
                  value={quantities[product.product_id] || 0}
                  onChange={(e) =>
                    handleQuantityChange(product.product_id, Number(e.target.value), product.stock)
                  }
                  className="qty-input"
                />
              </td>}
              <td>
                {sellMode && <button className="btn btn-green" onClick={() => handleAdd(product)}>
                  Añadir
                </button>}

                {role === "admin" && (
                  <>
                    <button
                      className="btn btn-blue"
                      onClick={() => onEdit && onEdit(product)}
                    >
                      Editar
                    </button>

                    <button
                      className="btn btn-red"
                      onClick={() => onDelete(product.product_id)}
                    >
                      Eliminar
                    </button>
                  </>
                )}
              </td>

            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default Table
