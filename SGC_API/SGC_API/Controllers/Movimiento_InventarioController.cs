using System.Collections.Generic;
using System.Web.Http;
using SGC_API.Data;
using SGC_API.Models;

namespace SGC_API.Controllers
{
    public class Movimiento_InventarioController : ApiController
    {
        // GET api/movimiento_inventario
        public List<Movimiento_Inventario> Get()
        {
            return Movimiento_InventarioData.Listar();
        }

        // GET api/movimiento_inventario/5
        public List<Movimiento_Inventario> Get(int id)
        {
            return Movimiento_InventarioData.Obtener(id);
        }

        // POST api/movimiento_inventario
        public bool Post([FromBody] Movimiento_Inventario oMov)
        {
            return Movimiento_InventarioData.registrarMovimientoInventario(oMov);
        }

        // PUT api/movimiento_inventario
        public bool Put([FromBody] Movimiento_Inventario oMov)
        {
            return Movimiento_InventarioData.actualizarMovimientoInventario(oMov);
        }

        // DELETE api/movimiento_inventario/5
        public bool Delete(int id)
        {
            return Movimiento_InventarioData.eliminarMovimientoInventario(id);
        }
    }
}
