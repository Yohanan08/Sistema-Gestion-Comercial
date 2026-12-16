using System.Collections.Generic;
using System.Web.Http;
using SGC_API.Data;
using SGC_API.Models;

namespace SGC_API.Controllers
{
    public class ImpuestoController : ApiController
    {
        // GET api/impuesto
        public List<Impuesto> Get()
        {
            return ImpuestoData.Listar();
        }

        // GET api/impuesto/5
        public List<Impuesto> Get(int id)
        {
            return ImpuestoData.Obtener(id);
        }

        // POST api/impuesto
        public bool Post([FromBody] Impuesto oImpuesto)
        {
            return ImpuestoData.registrarImpuesto(oImpuesto);
        }

        // PUT api/impuesto
        public bool Put([FromBody] Impuesto oImpuesto)
        {
            return ImpuestoData.actualizarImpuesto(oImpuesto);
        }

        // DELETE api/impuesto/5
        public bool Delete(int id)
        {
            return ImpuestoData.eliminarImpuesto(id);
        }
    }
}
