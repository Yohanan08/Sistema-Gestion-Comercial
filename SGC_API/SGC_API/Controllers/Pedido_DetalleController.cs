using System.Collections.Generic;
using System.Web.Http;
using SGC_API.Data;
using SGC_API.Models;

namespace SGC_API.Controllers
{
    public class Pedido_DetalleController : ApiController
    {
        // GET api/pedido_detalle
        public List<Pedido_Detalle> Get()
        {
            return Pedido_DetalleData.Listar();
        }

        // GET api/pedido_detalle/5
        public List<Pedido_Detalle> Get(int id)
        {
            return Pedido_DetalleData.Obtener(id);
        }

        // POST api/pedido_detalle
        public bool Post([FromBody] Pedido_Detalle oDetalle)
        {
            return Pedido_DetalleData.registrarPedidoDetalle(oDetalle);
        }

        // PUT api/pedido_detalle
        public bool Put([FromBody] Pedido_Detalle oDetalle)
        {
            return Pedido_DetalleData.actualizarPedidoDetalle(oDetalle);
        }

        // DELETE api/pedido_detalle/5
        public bool Delete(int id)
        {
            return Pedido_DetalleData.eliminarPedidoDetalle(id);
        }
    }
}
