using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using SGC_API.Models;

namespace SGC_API.Data
{
    public class Token_RecuperacionData
    {
        // 1. REGISTRAR TOKEN DE RECUPERACIÓN
        public static bool registrarTokenRecuperacion(Token_Recuperacion oToken)
        {
            ConexionBD objEst = new ConexionBD();
            string fechaExp = $"'{oToken.fecha_expiracion:yyyy-MM-dd HH:mm:ss}'";
            int usado = oToken.usado ? 1 : 0;

            string sentencia = $"EXECUTE usp_tokens_recuperacion_registrar {oToken.id_usuario}, '{oToken.token}', {fechaExp}, {usado}";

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

        // 2. ACTUALIZAR TOKEN DE RECUPERACIÓN
        public static bool actualizarTokenRecuperacion(Token_Recuperacion oToken)
        {
            ConexionBD objEst = new ConexionBD();
            string fechaExp = $"'{oToken.fecha_expiracion:yyyy-MM-dd HH:mm:ss}'";
            int usado = oToken.usado ? 1 : 0;

            string sentencia = $"EXECUTE usp_tokens_recuperacion_actualizar {oToken.id_token}, {oToken.id_usuario}, '{oToken.token}', {fechaExp}, {usado}";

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

        // 3. ELIMINAR TOKEN DE RECUPERACIÓN
        public static bool eliminarTokenRecuperacion(int id)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_tokens_recuperacion_eliminar {id}";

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

        // 4. LISTAR TOKENS DE RECUPERACIÓN
        public static List<Token_Recuperacion> Listar()
        {
            List<Token_Recuperacion> oLista = new List<Token_Recuperacion>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = "EXECUTE usp_tokens_recuperacion_listar";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Token_Recuperacion()
                    {
                        id_token = Convert.ToInt32(dr["id_token"]),
                        id_usuario = Convert.ToInt32(dr["id_usuario"]),
                        token = dr["token"].ToString(),
                        fecha_expiracion = Convert.ToDateTime(dr["fecha_expiracion"]),
                        usado = Convert.ToBoolean(dr["usado"])
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }

        // 5. OBTENER TOKEN POR ID
        public static List<Token_Recuperacion> Obtener(int id)
        {
            List<Token_Recuperacion> oLista = new List<Token_Recuperacion>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_tokens_recuperacion_consultar @id_token = {id}";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Token_Recuperacion()
                    {
                        id_token = Convert.ToInt32(dr["id_token"]),
                        id_usuario = Convert.ToInt32(dr["id_usuario"]),
                        token = dr["token"].ToString(),
                        fecha_expiracion = Convert.ToDateTime(dr["fecha_expiracion"]),
                        usado = Convert.ToBoolean(dr["usado"])
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }
    }
}