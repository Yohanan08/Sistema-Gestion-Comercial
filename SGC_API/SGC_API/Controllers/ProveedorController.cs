using System.Collections.Generic;
using System.Web.Http;
using SGC_API.Data;
using SGC_API.Models;

namespace SGC_API.Controllers
{
    public class ProveedorController : ApiController
    {
        // GET api/proveedor
        public List<Proveedor> Get()
        {
            return ProveedorData.Listar();
        }

        // GET api/proveedor/5
        public List<Proveedor> Get(int id)
        {
            return ProveedorData.Obtener(id);
        }

        // POST api/proveedor
        public bool Post([FromBody] Proveedor oProveedor)
        {
            return ProveedorData.registrarProveedor(oProveedor);
        }

        // PUT api/proveedor
        public bool Put([FromBody] Proveedor oProveedor)
        {
            return ProveedorData.actualizarProveedor(oProveedor);
        }

        // DELETE api/proveedor/5
        public bool Delete(int id)
        {
            return ProveedorData.eliminarProveedor(id);
        }
    }
}
