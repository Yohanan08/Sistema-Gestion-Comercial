using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using SGC_API.Models;

namespace SGC_API.Data
{
    public class Documento_ProveedorData
    {
        // 1. REGISTRAR DOCUMENTO DE PROVEEDOR
        public static bool registrarDocumentoProveedor(Documento_Proveedor oDoc)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_documentos_proveedores_registrar {oDoc.id_entrada}, '{oDoc.archivo_url}', '{oDoc.tipo_archivo}', {oDoc.id_usuario}";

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

        // 2. ACTUALIZAR DOCUMENTO DE PROVEEDOR
        public static bool actualizarDocumentoProveedor(Documento_Proveedor oDoc)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_documentos_proveedores_actualizar {oDoc.id_documento}, {oDoc.id_entrada}, '{oDoc.archivo_url}', '{oDoc.tipo_archivo}', {oDoc.id_usuario}";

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

        // 3. ELIMINAR DOCUMENTO DE PROVEEDOR
        public static bool eliminarDocumentoProveedor(int id)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_documentos_proveedores_eliminar {id}";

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

        // 4. LISTAR DOCUMENTOS DE PROVEEDORES
        public static List<Documento_Proveedor> Listar()
        {
            List<Documento_Proveedor> oLista = new List<Documento_Proveedor>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = "EXECUTE usp_documentos_proveedores_listar";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Documento_Proveedor()
                    {
                        id_documento = Convert.ToInt32(dr["id_documento"]),
                        id_entrada = Convert.ToInt32(dr["id_entrada"]),
                        archivo_url = dr["archivo_url"].ToString(),
                        tipo_archivo = dr["tipo_archivo"].ToString(),
                        id_usuario = Convert.ToInt32(dr["id_usuario"]),
                        fecha = Convert.ToDateTime(dr["fecha"])
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }

        // 5. OBTENER DOCUMENTO POR ID
        public static List<Documento_Proveedor> Obtener(int id)
        {
            List<Documento_Proveedor> oLista = new List<Documento_Proveedor>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_documentos_proveedores_consultar @id_documento = {id}";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Documento_Proveedor()
                    {
                        id_documento = Convert.ToInt32(dr["id_documento"]),
                        id_entrada = Convert.ToInt32(dr["id_entrada"]),
                        archivo_url = dr["archivo_url"].ToString(),
                        tipo_archivo = dr["tipo_archivo"].ToString(),
                        id_usuario = Convert.ToInt32(dr["id_usuario"]),
                        fecha = Convert.ToDateTime(dr["fecha"])
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }
    }
}