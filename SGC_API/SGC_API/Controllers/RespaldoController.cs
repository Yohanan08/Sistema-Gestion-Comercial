using System.Collections.Generic;
using System.Web.Http;
using SGC_API.Data;
using SGC_API.Models;

namespace SGC_API.Controllers
{
    public class RespaldoController : ApiController
    {
        // GET api/respaldo
        public List<Respaldo> Get()
        {
            return RespaldoData.Listar();
        }

        // GET api/respaldo/5
        public List<Respaldo> Get(int id)
        {
            return RespaldoData.Obtener(id);
        }

        // POST api/respaldo
        public bool Post([FromBody] Respaldo oRespaldo)
        {
            return RespaldoData.registrarRespaldo(oRespaldo);
        }

        // PUT api/respaldo
        public bool Put([FromBody] Respaldo oRespaldo)
        {
            return RespaldoData.actualizarRespaldo(oRespaldo);
        }

        // DELETE api/respaldo/5
        public bool Delete(int id)
        {
            return RespaldoData.eliminarRespaldo(id);
        }
    }
}
