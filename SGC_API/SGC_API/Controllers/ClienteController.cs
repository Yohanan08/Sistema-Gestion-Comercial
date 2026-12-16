using System.Collections.Generic;
using System.Web.Http;
using SGC_API.Data;
using SGC_API.Models;

namespace SGC_API.Controllers
{
    public class ClienteController : ApiController
    {
        // GET api/cliente
        public List<Cliente> Get()
        {
            return ClienteData.Listar();
        }

        // GET api/cliente/5
        public List<Cliente> Get(int id)
        {
            return ClienteData.Obtener(id);
        }

        // POST api/cliente
        public bool Post([FromBody] Cliente oCliente)
        {
            return ClienteData.registrarCliente(oCliente);
        }

        // PUT api/cliente/5
        public bool Put([FromBody] Cliente oCliente)
        {
            return ClienteData.actualizarCliente(oCliente);
        }

        // DELETE api/cliente/5
        public bool Delete(int id)
        {
            return ClienteData.eliminarCliente(id);
        }
    }
}