using System.Collections.Generic;
using System.Web.Http;
using SGC_API.Data;
using SGC_API.Models;

namespace SGC_API.Controllers
{
    public class Cotizacion_DetalleController : ApiController
    {
        // GET api/cotizacion_detalle
        public List<Cotizacion_Detalle> Get()
        {
            return Cotizacion_DetalleData.Listar();
        }

        // GET api/cotizacion_detalle/5
        public List<Cotizacion_Detalle> Get(int id)
        {
            return Cotizacion_DetalleData.Obtener(id);
        }

        // POST api/cotizacion_detalle
        public bool Post([FromBody] Cotizacion_Detalle oDetalle)
        {
            return Cotizacion_DetalleData.registrarCotizacionDetalle(oDetalle);
        }

        // PUT api/cotizacion_detalle
        public bool Put([FromBody] Cotizacion_Detalle oDetalle)
        {
            return Cotizacion_DetalleData.actualizarCotizacionDetalle(oDetalle);
        }

        // DELETE api/cotizacion_detalle/5
        public bool Delete(int id)
        {
            return Cotizacion_DetalleData.eliminarCotizacionDetalle(id);
        }
    }
}
