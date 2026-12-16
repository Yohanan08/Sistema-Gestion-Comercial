using System.Collections.Generic;
using System.Web.Http;
using SGC_API.Data;
using SGC_API.Models;

namespace SGC_API.Controllers
{
    public class Entrada_InventarioController : ApiController
    {
        // GET api/entrada_inventario
        public List<Entrada_Inventario> Get()
        {
            return Entrada_InventarioData.Listar();
        }

        // GET api/entrada_inventario/5
        public List<Entrada_Inventario> Get(int id)
        {
            return Entrada_InventarioData.Obtener(id);
        }

        // POST api/entrada_inventario
        public bool Post([FromBody] Entrada_Inventario oEntrada)
        {
            return Entrada_InventarioData.registrarEntradaInventario(oEntrada);
        }

        // PUT api/entrada_inventario
        public bool Put([FromBody] Entrada_Inventario oEntrada)
        {
            return Entrada_InventarioData.actualizarEntradaInventario(oEntrada);
        }

        // DELETE api/entrada_inventario/5
        public bool Delete(int id)
        {
            return Entrada_InventarioData.eliminarEntradaInventario(id);
        }
    }
}
