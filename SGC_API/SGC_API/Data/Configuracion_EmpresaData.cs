using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using SGC_API.Models;

namespace SGC_API.Data
{
    public class Configuracion_EmpresaData
    {
        // 1. REGISTRAR CONFIGURACIÓN DE EMPRESA
        public static bool registrarConfiguracionEmpresa(Configuracion_Empresa oConfig)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_configuracion_empresa_registrar '{oConfig.nombre}', '{oConfig.nit}', '{oConfig.direccion}', '{oConfig.telefono}', '{oConfig.correo}', '{oConfig.logo_url}'";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            else
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return true;
            }
        }

        // 2. ACTUALIZAR CONFIGURACIÓN DE EMPRESA
        public static bool actualizarConfiguracionEmpresa(Configuracion_Empresa oConfig)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_configuracion_empresa_actualizar {oConfig.id_config}, '{oConfig.nombre}', '{oConfig.nit}', '{oConfig.direccion}', '{oConfig.telefono}', '{oConfig.correo}', '{oConfig.logo_url}'";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            else
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return true;
            }
        }

        // 3. ELIMINAR CONFIGURACIÓN DE EMPRESA
        public static bool eliminarConfiguracionEmpresa(int id)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_configuracion_empresa_eliminar {id}";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            else
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return true;
            }
        }

        // 4. LISTAR CONFIGURACIONES DE EMPRESA
        public static List<Configuracion_Empresa> Listar()
        {
            List<Configuracion_Empresa> oLista = new List<Configuracion_Empresa>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = "EXECUTE usp_configuracion_empresa_listar";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Configuracion_Empresa()
                    {
                        id_config = Convert.ToInt32(dr["id_config"]),
                        nombre = dr["nombre"].ToString(),
                        nit = dr["nit"].ToString(),
                        direccion = dr["direccion"]?.ToString(),
                        telefono = dr["telefono"]?.ToString(),
                        correo = dr["correo"]?.ToString(),
                        logo_url = dr["logo_url"]?.ToString()
                    });
                }
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                return oLista;
            }
            else
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                return oLista;
            }
        }

        // 5. OBTENER CONFIGURACIÓN DE EMPRESA POR ID
        public static List<Configuracion_Empresa> Obtener(int id)
        {
            List<Configuracion_Empresa> oLista = new List<Configuracion_Empresa>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_configuracion_empresa_consultar @id_config = {id}";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Configuracion_Empresa()
                    {
                        id_config = Convert.ToInt32(dr["id_config"]),
                        nombre = dr["nombre"].ToString(),
                        nit = dr["nit"].ToString(),
                        direccion = dr["direccion"]?.ToString(),
                        telefono = dr["telefono"]?.ToString(),
                        correo = dr["correo"]?.ToString(),
                        logo_url = dr["logo_url"]?.ToString()
                    });
                }
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                return oLista;
            }
            else
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                return oLista;
            }
        }
    }
}