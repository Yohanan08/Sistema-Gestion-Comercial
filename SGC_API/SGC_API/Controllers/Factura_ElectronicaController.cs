using System.Collections.Generic;
using System.Web.Http;
using SGC_API.Data;
using SGC_API.Models;

namespace SGC_API.Controllers
{
    public class Factura_ElectronicaController : ApiController
    {
        // GET api/factura_electronica
        public List<Factura_Electronica> Get()
        {
            return Factura_ElectronicaData.Listar();
        }

        // GET api/factura_electronica/5
        public List<Factura_Electronica> Get(int id)
        {
            return Factura_ElectronicaData.Obtener(id);
        }

        // POST api/factura_electronica
        public bool Post([FromBody] Factura_Electronica oFactura)
        {
            return Factura_ElectronicaData.registrarFacturaElectronica(oFactura);
        }

        // PUT api/factura_electronica
        public bool Put([FromBody] Factura_Electronica oFactura)
        {
            return Factura_ElectronicaData.actualizarFacturaElectronica(oFactura);
        }

        // DELETE api/factura_electronica/5
        public bool Delete(int id)
        {
            return Factura_ElectronicaData.eliminarFacturaElectronica(id);
        }
    }
}
