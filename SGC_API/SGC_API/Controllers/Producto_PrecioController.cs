using System.Collections.Generic;
using System.Web.Http;
using SGC_API.Data;
using SGC_API.Models;

namespace SGC_API.Controllers
{
    public class Producto_PrecioController : ApiController
    {
        // GET api/producto_precio
        public List<Producto_Precio> Get()
        {
            return Producto_PrecioData.Listar();
        }

        // GET api/producto_precio/1/2   (idProducto / idLista)
        [HttpGet]
        [Route("api/producto_precio/{idProducto:int}/{idLista:int}")]
        public List<Producto_Precio> Get(int idProducto, int idLista)
        {
            return Producto_PrecioData.Obtener(idProducto, idLista);
        }

        // POST api/producto_precio
        public bool Post([FromBody] Producto_Precio oPrecio)
        {
            return Producto_PrecioData.registrarProductoPrecio(oPrecio);
        }

        // PUT api/producto_precio
        public bool Put([FromBody] Producto_Precio oPrecio)
        {
            return Producto_PrecioData.actualizarProductoPrecio(oPrecio);
        }

        // DELETE api/producto_precio/1/2   (idProducto / idLista)
        [HttpDelete]
        [Route("api/producto_precio/{idProducto:int}/{idLista:int}")]
        public bool Delete(int idProducto, int idLista)
        {
            return Producto_PrecioData.eliminarProductoPrecio(idProducto, idLista);
        }
    }
}
