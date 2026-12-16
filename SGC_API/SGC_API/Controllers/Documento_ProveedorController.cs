using System.Collections.Generic;
using System.Web.Http;
using SGC_API.Data;
using SGC_API.Models;

namespace SGC_API.Controllers
{
    public class Documento_ProveedorController : ApiController
    {
        // GET api/documento_proveedor
        public List<Documento_Proveedor> Get()
        {
            return Documento_ProveedorData.Listar();
        }

        // GET api/documento_proveedor/5
        public List<Documento_Proveedor> Get(int id)
        {
            return Documento_ProveedorData.Obtener(id);
        }

        // POST api/documento_proveedor
        public bool Post([FromBody] Documento_Proveedor oDoc)
        {
            return Documento_ProveedorData.registrarDocumentoProveedor(oDoc);
        }

        // PUT api/documento_proveedor
        public bool Put([FromBody] Documento_Proveedor oDoc)
        {
            return Documento_ProveedorData.actualizarDocumentoProveedor(oDoc);
        }

        // DELETE api/documento_proveedor/5
        public bool Delete(int id)
        {
            return Documento_ProveedorData.eliminarDocumentoProveedor(id);
        }
    }
}
