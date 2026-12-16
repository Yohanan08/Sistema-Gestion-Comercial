using System.Collections.Generic;
using System.Web.Http;
using SGC_API.Data;
using SGC_API.Models;

namespace SGC_API.Controllers
{
    public class DespachoController : ApiController
    {
        // GET api/despacho
        public List<Despacho> Get()
        {
            return DespachoData.Listar();
        }

        // GET api/despacho/5
        public List<Despacho> Get(int id)
        {
            return DespachoData.Obtener(id);
        }

        // POST api/despacho
        public bool Post([FromBody] Despacho oDespacho)
        {
            return DespachoData.registrarDespacho(oDespacho);
        }

        // PUT api/despacho
        public bool Put([FromBody] Despacho oDespacho)
        {
            return DespachoData.actualizarDespacho(oDespacho);
        }

        // DELETE api/despacho/5
        public bool Delete(int id)
        {
            return DespachoData.eliminarDespacho(id);
        }
    }
}
