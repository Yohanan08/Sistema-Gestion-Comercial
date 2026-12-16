using System.Collections.Generic;
using System.Web.Http;
using SGC_API.Data;
using SGC_API.Models;

namespace SGC_API.Controllers
{
    public class Rol_PermisoController : ApiController
    {
        // GET api/rol_permiso
        public List<Rol_Permiso> Get()
        {
            return Rol_PermisoData.Listar();
        }

        // GET api/rol_permiso/1/2   (idRol / idPermiso)
        [HttpGet]
        [Route("api/rol_permiso/{idRol:int}/{idPermiso:int}")]
        public List<Rol_Permiso> Get(int idRol, int idPermiso)
        {
            return Rol_PermisoData.Obtener(idRol, idPermiso);
        }

        // POST api/rol_permiso
        public bool Post([FromBody] Rol_Permiso oRolPermiso)
        {
            return Rol_PermisoData.registrarRolPermiso(oRolPermiso);
        }

        // PUT api/rol_permiso
        public bool Put([FromBody] Rol_Permiso oRolPermiso)
        {
            return Rol_PermisoData.actualizarRolPermiso(oRolPermiso);
        }

        // DELETE api/rol_permiso/1/2   (idRol / idPermiso)
        [HttpDelete]
        [Route("api/rol_permiso/{idRol:int}/{idPermiso:int}")]
        public bool Delete(int idRol, int idPermiso)
        {
            return Rol_PermisoData.eliminarRolPermiso(idRol, idPermiso);
        }
    }
}
