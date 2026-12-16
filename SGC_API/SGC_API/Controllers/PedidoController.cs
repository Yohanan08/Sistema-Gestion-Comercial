using System.Collections.Generic;
using System.Web.Http;
using SGC_API.Data;
using SGC_API.Models;

namespace SGC_API.Controllers
{
    public class PedidoController : ApiController
    {
        // GET api/pedido
        public List<Pedido> Get()
        {
            return PedidoData.Listar();
        }

        // GET api/pedido/5
        public List<Pedido> Get(int id)
        {
            return PedidoData.Obtener(id);
        }

        // POST api/pedido
        public bool Post([FromBody] Pedido oPedido)
        {
            return PedidoData.registrarPedido(oPedido);
        }

        // PUT api/pedido
        public bool Put([FromBody] Pedido oPedido)
        {
            return PedidoData.actualizarPedido(oPedido);
        }

        // DELETE api/pedido/5
        public bool Delete(int id)
        {
            return PedidoData.eliminarPedido(id);
        }
    }
}
