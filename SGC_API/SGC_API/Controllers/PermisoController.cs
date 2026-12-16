using System.Collections.Generic;
using System.Web.Http;
using SGC_API.Data;
using SGC_API.Models;

namespace SGC_API.Controllers
{
    public class PermisoController : ApiController
    {
        // GET api/permiso
        public List<Permiso> Get()
        {
            return PermisoData.Listar();
        }

        // GET api/permiso/5
        public List<Permiso> Get(int id)
        {
            return PermisoData.Obtener(id);
        }

        // POST api/permiso
        public bool Post([FromBody] Permiso oPermiso)
        {
            return PermisoData.registrarPermiso(oPermiso);
        }

        // PUT api/permiso
        public bool Put([FromBody] Permiso oPermiso)
        {
            return PermisoData.actualizarPermiso(oPermiso);
        }

        // DELETE api/permiso/5
        public bool Delete(int id)
        {
            return PermisoData.eliminarPermiso(id);
        }
    }
}
