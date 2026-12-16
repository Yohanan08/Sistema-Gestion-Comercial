using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using SGC_API.Models;

namespace SGC_API.Data
{
    public class ProveedorData
    {
        // 1. REGISTRAR PROVEEDOR
        public static bool registrarProveedor(Proveedor oProveedor)
        {
            ConexionBD objEst = new ConexionBD();
            string tel = string.IsNullOrEmpty(oProveedor.telefono) ? "NULL" : $"'{oProveedor.telefono}'";
            string dir = string.IsNullOrEmpty(oProveedor.direccion) ? "NULL" : $"'{oProveedor.direccion}'";

            string sentencia = $"EXECUTE usp_proveedores_registrar '{oProveedor.nombre}', '{oProveedor.nit}', {tel}, {dir}";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            objEst = null;
            return true;
        }

        // 2. ACTUALIZAR PROVEEDOR
        public static bool actualizarProveedor(Proveedor oProveedor)
        {
            ConexionBD objEst = new ConexionBD();
            string tel = string.IsNullOrEmpty(oProveedor.telefono) ? "NULL" : $"'{oProveedor.telefono}'";
            string dir = string.IsNullOrEmpty(oProveedor.direccion) ? "NULL" : $"'{oProveedor.direccion}'";

            string sentencia = $"EXECUTE usp_proveedores_actualizar {oProveedor.id_proveedor}, '{oProveedor.nombre}', '{oProveedor.nit}', {tel}, {dir}";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            objEst = null;
            return true;
        }

        // 3. ELIMINAR PROVEEDOR
        public static bool eliminarProveedor(int id)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_proveedores_eliminar {id}";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            objEst = null;
            return true;
        }

        // 4. LISTAR PROVEEDORES
        public static List<Proveedor> Listar()
        {
            List<Proveedor> oLista = new List<Proveedor>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = "EXECUTE usp_proveedores_listar";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Proveedor()
                    {
                        id_proveedor = Convert.ToInt32(dr["id_proveedor"]),
                        nombre = dr["nombre"].ToString(),
                        nit = dr["nit"].ToString(),
                        telefono = dr["telefono"]?.ToString(),
                        direccion = dr["direccion"]?.ToString()
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }

        // 5. OBTENER PROVEEDOR POR ID
        public static List<Proveedor> Obtener(int id)
        {
            List<Proveedor> oLista = new List<Proveedor>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_proveedores_consultar @id_proveedor = {id}";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Proveedor()
                    {
                        id_proveedor = Convert.ToInt32(dr["id_proveedor"]),
                        nombre = dr["nombre"].ToString(),
                        nit = dr["nit"].ToString(),
                        telefono = dr["telefono"]?.ToString(),
                        direccion = dr["direccion"]?.ToString()
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }
    }
}