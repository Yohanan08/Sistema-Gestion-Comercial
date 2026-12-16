using System.Collections.Generic;
using System.Web.Http;
using SGC_API.Data;
using SGC_API.Models;

namespace SGC_API.Controllers
{
    public class Entrada_DetalleController : ApiController
    {
        // GET api/entrada_detalle
        public List<Entrada_Detalle> Get()
        {
            return Entrada_DetalleData.Listar();
        }

        // GET api/entrada_detalle/5
        public List<Entrada_Detalle> Get(int id)
        {
            return Entrada_DetalleData.Obtener(id);
        }

        // POST api/entrada_detalle
        public bool Post([FromBody] Entrada_Detalle oDetalle)
        {
            return Entrada_DetalleData.registrarEntradaDetalle(oDetalle);
        }

        // PUT api/entrada_detalle
        public bool Put([FromBody] Entrada_Detalle oDetalle)
        {
            return Entrada_DetalleData.actualizarEntradaDetalle(oDetalle);
        }

        // DELETE api/entrada_detalle/5
        public bool Delete(int id)
        {
            return Entrada_DetalleData.eliminarEntradaDetalle(id);
        }
    }
}
