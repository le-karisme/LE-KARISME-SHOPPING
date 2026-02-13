export default function ProductCard({ product, onAdd }) {
  return (
    <article className='bg-white rounded-2xl shadow p-4 flex flex-col'>
      <img src={product.image} alt={product.name} className='h-48 w-full object-cover rounded-md mb-4' />
      <h2 className='font-semibold text-lg'>{product.name}</h2>
      <p className='text-sm text-gray-600 flex-1'>{product.stock} en stock</p>
      <div className='mt-3 flex items-center justify-between'>
        <div>
          <div className='text-lg font-bold'>{product.price.toFixed(2)} $</div>
        </div>
        <button onClick={onAdd} className='px-3 py-2 rounded-full border hover:bg-gray-100'>Ajouter</button>
      </div>
    </article>
  )
}
