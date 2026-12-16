using System.Collections.Generic;
using System.Web.Http;
using SGC_API.Data;
using SGC_API.Models;

namespace SGC_API.Controllers
{
    public class CotizacionController : ApiController
    {
        // GET api/cotizacion
        public List<Cotizacion> Get()
        {
            return CotizacionData.Listar();
        }

        // GET api/cotizacion/5
        public List<Cotizacion> Get(int id)
        {
            return CotizacionData.Obtener(id);
        }

        // POST api/cotizacion
        public bool Post([FromBody] Cotizacion oCotizacion)
        {
            return CotizacionData.registrarCotizacion(oCotizacion);
        }

        // PUT api/cotizacion
        public bool Put([FromBody] Cotizacion oCotizacion)
        {
            return CotizacionData.actualizarCotizacion(oCotizacion);
        }

        // DELETE api/cotizacion/5
        public bool Delete(int id)
        {
            return CotizacionData.eliminarCotizacion(id);
        }
    }
}
