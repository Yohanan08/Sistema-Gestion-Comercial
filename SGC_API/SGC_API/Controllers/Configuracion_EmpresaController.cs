using System.Collections.Generic;
using System.Web.Http;
using SGC_API.Data;
using SGC_API.Models;

namespace SGC_API.Controllers
{
    public class Configuracion_EmpresaController : ApiController
    {
        // GET api/configuracion_empresa
        public List<Configuracion_Empresa> Get()
        {
            return Configuracion_EmpresaData.Listar();
        }

        // GET api/configuracion_empresa/5
        public List<Configuracion_Empresa> Get(int id)
        {
            return Configuracion_EmpresaData.Obtener(id);
        }

        // POST api/configuracion_empresa
        public bool Post([FromBody] Configuracion_Empresa oConfig)
        {
            return Configuracion_EmpresaData.registrarConfiguracionEmpresa(oConfig);
        }

        // PUT api/configuracion_empresa
        public bool Put([FromBody] Configuracion_Empresa oConfig)
        {
            return Configuracion_EmpresaData.actualizarConfiguracionEmpresa(oConfig);
        }

        // DELETE api/configuracion_empresa/5
        public bool Delete(int id)
        {
            return Configuracion_EmpresaData.eliminarConfiguracionEmpresa(id);
        }
    }
}
