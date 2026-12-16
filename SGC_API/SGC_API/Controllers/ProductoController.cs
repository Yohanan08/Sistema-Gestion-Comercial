using System.Collections.Generic;
using System.Web.Http;
using SGC_API.Data;
using SGC_API.Models;

namespace SGC_API.Controllers
{
    public class ProductoController : ApiController
    {
        // GET api/producto
        public List<Producto> Get()
        {
            return ProductoData.Listar();
        }

        // GET api/producto/5
        public List<Producto> Get(int id)
        {
            return ProductoData.Obtener(id);
        }

        // POST api/producto
        public bool Post([FromBody] Producto oProducto)
        {
            return ProductoData.registrarProducto(oProducto);
        }

        // PUT api/producto
        public bool Put([FromBody] Producto oProducto)
        {
            return ProductoData.actualizarProducto(oProducto);
        }

        // DELETE api/producto/5
        public bool Delete(int id)
        {
            return ProductoData.eliminarProducto(id);
        }
    }
}
