using System.Collections.Generic;
using System.Web.Http;
using SGC_API.Data;
using SGC_API.Models;

namespace SGC_API.Controllers
{
    public class Lista_PrecioController : ApiController
    {
        // GET api/lista_precio
        public List<Lista_Precio> Get()
        {
            return Lista_PrecioData.Listar();
        }

        // GET api/lista_precio/5
        public List<Lista_Precio> Get(int id)
        {
            return Lista_PrecioData.Obtener(id);
        }

        // POST api/lista_precio
        public bool Post([FromBody] Lista_Precio oListaPrecio)
        {
            return Lista_PrecioData.registrarListaPrecio(oListaPrecio);
        }

        // PUT api/lista_precio
        public bool Put([FromBody] Lista_Precio oListaPrecio)
        {
            return Lista_PrecioData.actualizarListaPrecio(oListaPrecio);
        }

        // DELETE api/lista_precio/5
        public bool Delete(int id)
        {
            return Lista_PrecioData.eliminarListaPrecio(id);
        }
    }
}
